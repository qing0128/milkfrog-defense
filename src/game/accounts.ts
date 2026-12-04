import { createClient, type Session, type SupabaseClient, type User } from '@supabase/supabase-js';
import type { SaveData } from './save';

const SAVE_TABLE = 'game_saves';

export class Accounts {
  private client: SupabaseClient | null = null;
  private currentSession: Session | null = null;
  private profileMode: 'guest' | 'account' = 'guest';
  private pendingSave: SaveData | null = null;
  private saveTimer: number | undefined;
  private syncing: Promise<void> = Promise.resolve();
  cloudSaveExists: boolean | null = null;
  lastError: string | null = null;

  constructor() {
    const url = import.meta.env.VITE_SUPABASE_URL?.trim();
    const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
    if (url && anonKey) {
      this.client = createClient(url, anonKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
      });
    }
  }

  get isConfigured() {
    return this.client !== null;
  }

  get user(): User | null {
    return this.currentSession?.user ?? null;
  }

  get localKey() {
    return this.user && this.profileMode === 'account'
      ? `milkfrog_defense_save_v1:${this.user.id}`
      : 'milkfrog_defense_save_v1';
  }

  get isUsingAccountProfile() {
    return !!this.user && this.profileMode === 'account';
  }

  async initialize() {
    if (!this.client) return null;
    const { data, error } = await this.client.auth.getSession();
    if (error) throw error;
    this.currentSession = data.session;
    this.profileMode = data.session ? 'account' : 'guest';
    this.cloudSaveExists = null;
    this.client.auth.onAuthStateChange((event, session) => {
      this.currentSession = session;
      if (!session) {
        this.profileMode = 'guest';
        this.cloudSaveExists = null;
      } else if (event === 'SIGNED_IN') {
        this.profileMode = 'account';
      }
    });
    return this.user;
  }

  async signUp(email: string, password: string) {
    this.cloudSaveExists = null;
    const client = this.requireClient();
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: window.location.origin },
    });
    if (error) throw error;
    this.currentSession = data.session;
    this.profileMode = data.session ? 'account' : 'guest';
    return { user: data.user, needsEmailConfirmation: data.session === null };
  }

  async signIn(email: string, password: string) {
    this.cloudSaveExists = null;
    const client = this.requireClient();
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw error;
    this.currentSession = data.session;
    this.profileMode = 'account';
    return data.user;
  }

  async signOut() {
    try {
      await this.flushSave();
    } catch (error) {
      console.warn('[账号] 退出前同步失败，本机缓存仍会保留。', error);
    }
    const client = this.requireClient();
    const { error } = await client.auth.signOut();
    if (error) throw error;
    this.currentSession = null;
    this.profileMode = 'guest';
    this.pendingSave = null;
    window.clearTimeout(this.saveTimer);
  }

  async readCloudSave() {
    const user = this.user;
    const client = this.requireClient();
    if (!user) return null;
    this.cloudSaveExists = null;
    const { data, error } = await client
      .from(SAVE_TABLE)
      .select('save_data')
      .eq('user_id', user.id)
      .maybeSingle();
    if (error) {
      this.lastError = error.message;
      throw error;
    }
    this.cloudSaveExists = data !== null;
    this.lastError = null;
    return (data?.save_data as SaveData | undefined) ?? null;
  }

  scheduleSave(save: SaveData) {
    if (!this.isUsingAccountProfile || !this.client || this.cloudSaveExists === false) return;
    this.pendingSave = structuredClone(save);
    window.clearTimeout(this.saveTimer);
    this.saveTimer = window.setTimeout(() => {
      void this.flushSave().catch((error: unknown) => {
        this.lastError = error instanceof Error ? error.message : '云存档同步失败。';
        console.warn('[存档] 云端同步失败，本机副本仍已保存。', error);
      });
    }, 500);
  }

  async flushSave() {
    window.clearTimeout(this.saveTimer);
    if (!this.client || !this.isUsingAccountProfile || !this.pendingSave) return this.syncing;
    const user = this.user;
    if (!user) return this.syncing;
    const userId = user.id;
    const saveData = this.pendingSave;
    this.pendingSave = null;
    this.syncing = this.syncing.catch(() => {}).then(async () => {
      const { error } = await this.requireClient()
        .from(SAVE_TABLE)
        .upsert({ user_id: userId, save_data: saveData, updated_at: new Date().toISOString() });
      if (error) {
        this.lastError = error.message;
        throw error;
      }
      this.lastError = null;
    });
    try {
      await this.syncing;
    } catch (error) {
      this.pendingSave ??= saveData;
      throw error;
    }
    if (this.pendingSave) await this.flushSave();
  }

  allowCloudSave() {
    if (this.isUsingAccountProfile) this.cloudSaveExists = true;
  }

  useGuestProfile() {
    this.profileMode = 'guest';
  }

  useAccountProfile() {
    if (!this.user) throw new Error('请先登录账号。');
    this.profileMode = 'account';
  }

  private requireClient() {
    if (!this.client) throw new Error('尚未配置 Supabase，请先设置项目地址和公开密钥。');
    return this.client;
  }
}
