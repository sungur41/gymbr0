(function (global) {
  'use strict';

  var STORAGE_KEY = 'gymbr0_sb_auth';

  var client = null;
  var currentConfig = { url: '', anonKey: '' };
  var initPromise = null;
  var pendingListeners = [];

  function cleanStr(val) {
    return typeof val === 'string' ? val.trim() : '';
  }

  function readInlineConfig() {
    var cfg = global.SUPABASE_CONFIG;
    if (!cfg || typeof cfg !== 'object') return null;
    var url = cleanStr(cfg.url);
    var anonKey = cleanStr(cfg.anonKey);
    if (!url || !anonKey) return null;
    return { url: url, anonKey: anonKey };
  }

  async function fetchRemoteConfig() {
    var controller =
      typeof global.AbortController === 'function' ? new global.AbortController() : null;
    var timer = controller
      ? setTimeout(function () {
          controller.abort();
        }, 6000)
      : null;
    try {
      var configUrl =
        typeof global.getApiUrl === 'function' ? global.getApiUrl('/api/config') : '/api/config';
      var fetchOpts = {
        method: 'GET',
        cache: 'no-store',
        headers: { Accept: 'application/json' },
      };
      if (controller) {
        fetchOpts.signal = controller.signal;
      }
      var res = await fetch(configUrl, fetchOpts);
      if (!res.ok) return null;
      var data = await res.json();
      var url = cleanStr(data && data.supabaseUrl);
      var anonKey = cleanStr(data && data.supabaseAnonKey);
      if (!url || !anonKey) return null;
      return { url: url, anonKey: anonKey };
    } catch (_) {
      return null;
    } finally {
      if (timer !== null) {
        clearTimeout(timer);
      }
    }
  }

  function attachAuthListener(cb) {
    var res = client.auth.onAuthStateChange(function (event, session) {
      cb(event, session);
    });
    var subscription = res && res.data && res.data.subscription;
    return function unsubscribe() {
      if (subscription && typeof subscription.unsubscribe === 'function') {
        subscription.unsubscribe();
      }
    };
  }

  function flushPendingListeners() {
    if (!client || pendingListeners.length === 0) return;
    var list = pendingListeners.splice(0, pendingListeners.length);
    for (var i = 0; i < list.length; i++) {
      var entry = list[i];
      if (!entry.active) continue;
      entry.unsubscribe = attachAuthListener(entry.cb);
    }
  }

  async function init() {
    if (client) return client;
    if (initPromise) return initPromise;

    initPromise = (async function () {
      var cfg = readInlineConfig();
      if (!cfg) {
        cfg = await fetchRemoteConfig();
      }
      if (!cfg || !global.supabase || typeof global.supabase.createClient !== 'function') {
        currentConfig = { url: '', anonKey: '' };
        client = null;
        return null;
      }

      currentConfig = { url: cfg.url, anonKey: cfg.anonKey };
      client = global.supabase.createClient(cfg.url, cfg.anonKey, {
        auth: {
          storage: global.localStorage,
          storageKey: STORAGE_KEY,
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          flowType: 'pkce',
        },
      });

      flushPendingListeners();
      return client;
    })();

    try {
      return await initPromise;
    } finally {
      if (!client) {
        initPromise = null;
      }
    }
  }

  function getClient() {
    return client;
  }

  function isConfigured() {
    return Boolean(client && currentConfig.url && currentConfig.anonKey);
  }

  function requireClient() {
    if (!client) {
      throw new Error('Supabase is not configured.');
    }
    return client;
  }

  async function getSession() {
    if (!client) return null;
    var result = await client.auth.getSession();
    if (result.error) return null;
    return (result.data && result.data.session) || null;
  }

  async function getAccessToken() {
    var session = await getSession();
    return (session && session.access_token) || null;
  }

  async function signUp(email, password, fullName) {
    var sb = requireClient();
    var trimmedName = cleanStr(fullName);
    var result = await sb.auth.signUp({
      email: email,
      password: password,
      options: {
        data: trimmedName ? { full_name: trimmedName } : undefined,
        emailRedirectTo: global.location.origin,
      },
    });
    if (result.error) throw result.error;

    var user = (result.data && result.data.user) || null;
    var session = (result.data && result.data.session) || null;
    var alreadyRegistered = Boolean(
      user && !session && Array.isArray(user.identities) && user.identities.length === 0
    );
    var needsEmailConfirmation = Boolean(
      user && !session && !(Array.isArray(user.identities) && user.identities.length === 0)
    );

    return {
      user: user,
      session: session,
      needsEmailConfirmation: needsEmailConfirmation,
      alreadyRegistered: alreadyRegistered,
    };
  }

  async function signIn(email, password) {
    var sb = requireClient();
    var result = await sb.auth.signInWithPassword({
      email: email,
      password: password,
    });
    if (result.error) throw result.error;
    return {
      user: (result.data && result.data.user) || null,
      session: (result.data && result.data.session) || null,
    };
  }

  async function signOut() {
    if (!client) return;
    try {
      var res = await client.auth.signOut({ scope: 'local' });
      if (res && res.error) {
        await client.auth.signOut();
      }
    } catch (_) {
      await client.auth.signOut();
    }
  }

  async function resendConfirmation(email) {
    var sb = requireClient();
    var result = await sb.auth.resend({
      type: 'signup',
      email: email,
      options: {
        emailRedirectTo: global.location.origin,
      },
    });
    if (result.error) throw result.error;
    return result.data;
  }

  async function resetPassword(email) {
    var sb = requireClient();
    var result = await sb.auth.resetPasswordForEmail(email, {
      redirectTo: global.location.origin,
    });
    if (result.error) throw result.error;
    return result.data;
  }

  async function updatePassword(newPassword) {
    var sb = requireClient();
    var result = await sb.auth.updateUser({
      password: newPassword,
    });
    if (result.error) throw result.error;
    return result.data;
  }

  function onAuthChange(cb) {
    if (typeof cb !== 'function') {
      return function () {};
    }
    if (client) {
      return attachAuthListener(cb);
    }
    var entry = { cb: cb, active: true, unsubscribe: null };
    pendingListeners.push(entry);
    return function () {
      entry.active = false;
      if (typeof entry.unsubscribe === 'function') {
        entry.unsubscribe();
      }
    };
  }

  global.SupabaseBridge = {
    init: init,
    getClient: getClient,
    isConfigured: isConfigured,
    getSession: getSession,
    getAccessToken: getAccessToken,
    signUp: signUp,
    signIn: signIn,
    signOut: signOut,
    resendConfirmation: resendConfirmation,
    resetPassword: resetPassword,
    updatePassword: updatePassword,
    onAuthChange: onAuthChange,
  };
})(window);
