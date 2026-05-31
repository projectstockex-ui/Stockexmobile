import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, StyleSheet, ActivityIndicator, Text, TouchableOpacity } from 'react-native';
import { WebView } from 'react-native-webview';
import { WEB_CLIENT_URL } from '../../config';
import ScreenHeader from '../../components/ScreenHeader';
import { getStoredUser, getToken } from '../../api/stockexClient';
import { stockexColors } from '../../theme/stockexTheme';

/** Strip non-JSON-safe fields before WebView localStorage inject. */
function sanitizeSession(session) {
  if (!session || typeof session !== 'object') return {};
  try {
    return JSON.parse(JSON.stringify(session));
  } catch {
    return {
      token: session.token,
      email: session.email,
      username: session.username,
      fullName: session.fullName,
      _id: session._id != null ? String(session._id) : undefined,
    };
  }
}

/**
 * localStorage values must be strings. Storing JSON.parse(...) writes "[object Object]"
 * and breaks web AuthContext (SyntaxError on JSON.parse).
 */
function buildInjectScript(session, webClientBase) {
  const clean = sanitizeSession(session);
  const userStorageLiteral = JSON.stringify(JSON.stringify(clean));
  const webOrigin = String(webClientBase || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  return `
    (function() {
      try {
        window.__STOCKEX_MOBILE_EMBED__ = true;
        window.__STOCKEX_API_URL__ = '';
        window.__STOCKEX_SOCKET_URL__ = '${webOrigin}';
        localStorage.removeItem('user');
        localStorage.setItem('user', ${userStorageLiteral});
      } catch (e) {
        console.error('[Stockex mobile embed]', e);
      }
    })();
    true;
  `;
}

export default function GameWebScreen({ route, navigation }) {
  const { gameId, gameName } = route.params || {};
  const [sessionUser, setSessionUser] = useState(null);
  const [sessionReady, setSessionReady] = useState(false);
  const [webError, setWebError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [stored, token] = await Promise.all([getStoredUser(), getToken()]);
        if (cancelled) return;
        const merged = sanitizeSession({
          ...(stored || {}),
          token: token || stored?.token,
        });
        setSessionUser(merged.token ? merged : null);
      } catch (e) {
        if (!cancelled) setWebError(e.message || 'Session load failed');
      } finally {
        if (!cancelled) setSessionReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const uri = useMemo(() => {
    const base = (WEB_CLIENT_URL || '').replace(/\/$/, '');
    const params = new URLSearchParams();
    params.set('embed', '1');
    if (gameId) params.set('game', gameId);
    return `${base}/user/games?${params.toString()}`;
  }, [gameId]);

  const injectedBefore = useMemo(
    () => (sessionUser ? buildInjectScript(sessionUser, WEB_CLIENT_URL) : 'true;'),
    [sessionUser]
  );

  const onWebMessage = useCallback(
    (event) => {
      try {
        const raw = event.nativeEvent?.data;
        if (!raw || typeof raw !== 'string') return;
        const data = JSON.parse(raw);
        if (data?.type === 'goBack') {
          navigation.goBack();
        }
      } catch {
        /* ignore non-JSON postMessage from web libs */
      }
    },
    [navigation]
  );

  if (!WEB_CLIENT_URL) {
    return (
      <View style={styles.container}>
        <ScreenHeader title={gameName || 'Game'} onBack={() => navigation.goBack()} />
        <View style={styles.center}>
          <Text style={styles.noWebTitle}>Web client URL not set</Text>
          <Text style={styles.noWebHint}>
            Add WEB_CLIENT_URL to Stockex-client/.env{'\n'}
            Example: http://YOUR_IP:5173{'\n\n'}
            Run web client: cd client && npm run dev
          </Text>
        </View>
      </View>
    );
  }

  if (!sessionReady) {
    return (
      <View style={styles.container}>
        <ScreenHeader title={gameName || 'Game'} onBack={() => navigation.goBack()} />
        <ActivityIndicator color={stockexColors.purple} style={{ marginTop: 40 }} />
      </View>
    );
  }

  if (!sessionUser?.token) {
    return (
      <View style={styles.container}>
        <ScreenHeader title={gameName || 'Game'} onBack={() => navigation.goBack()} />
        <View style={styles.center}>
          <Text style={styles.noWebTitle}>Not logged in</Text>
          <Text style={styles.noWebHint}>Please login again from the app home screen.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScreenHeader title={gameName || 'Game'} onBack={() => navigation.goBack()} />
      {webError ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{webError}</Text>
          <TouchableOpacity onPress={() => setWebError(null)}>
            <Text style={styles.retryText}>Dismiss</Text>
          </TouchableOpacity>
        </View>
      ) : null}
      <WebView
        key={`${uri}-${sessionUser.token?.slice(-8)}`}
        source={{ uri }}
        injectedJavaScriptBeforeContentLoaded={injectedBefore}
        onMessage={onWebMessage}
        startInLoadingState
        javaScriptEnabled
        domStorageEnabled
        sharedCookiesEnabled
        mixedContentMode="always"
        allowsInlineMediaPlayback
        setSupportMultipleWindows={false}
        originWhitelist={['*']}
        onError={(e) => setWebError(e.nativeEvent?.description || 'Failed to load game')}
        onHttpError={(e) =>
          setWebError(`HTTP ${e.nativeEvent?.statusCode || '?'} — is web client running on ${WEB_CLIENT_URL}?`)
        }
        renderLoading={() => (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color={stockexColors.purple} />
            <Text style={styles.loadingHint}>Loading {gameName || 'game'}…</Text>
          </View>
        )}
        style={styles.webview}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: stockexColors.bg },
  webview: { flex: 1, backgroundColor: stockexColors.bg },
  loader: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: stockexColors.bg,
  },
  loadingHint: { color: stockexColors.textMuted, marginTop: 12, fontSize: 13 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  noWebTitle: { color: stockexColors.text, fontSize: 18, fontWeight: '700', marginBottom: 12 },
  noWebHint: { color: stockexColors.textMuted, textAlign: 'center', lineHeight: 22, fontSize: 14 },
  errorBanner: {
    backgroundColor: '#422006',
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  errorText: { color: '#fde68a', flex: 1, fontSize: 12 },
  retryText: { color: stockexColors.purple, fontWeight: '700', fontSize: 12 },
});
