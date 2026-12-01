import {useEffect, useState, useSyncExternalStore} from 'react';

import I18n from '@/oceans/i18n';
import {offlineNoticeLines} from '@/oceans/offlineActivities';
import {getSaveStatus, saveProgress, subscribeToSaves} from '@/oceans/progress';
import type {State} from '@/oceans/state';

export default function ConnectivityStatus({
  state,
}: {
  state: Pick<State, 'appMode' | 'offlineActivities'>;
}) {
  const [online, setOnline] = useState(navigator.onLine);
  const [reconnected, setReconnected] = useState(false);
  const saveStatus = useSyncExternalStore(subscribeToSaves, getSaveStatus);
  useEffect(() => {
    const offline = () => {
      setOnline(false);
      setReconnected(false);
      saveProgress();
    };
    const reconnect = () => {
      setOnline(true);
      setReconnected(true);
      saveProgress();
    };
    window.addEventListener('offline', offline);
    window.addEventListener('online', reconnect);
    return () => {
      window.removeEventListener('offline', offline);
      window.removeEventListener('online', reconnect);
    };
  }, []);
  const lines = !online
    ? offlineNoticeLines(state)
    : reconnected
      ? [{key: 'reconnectedNotice', text: I18n.t('reconnectedNotice')}]
      : [];
  const saveMessage =
    saveStatus === 'unavailable'
      ? 'progressUnavailable'
      : saveStatus === 'restored'
        ? 'progressRestored'
        : saveStatus === 'saved'
          ? 'progressSaved'
          : null;
  if (lines.length === 0 && !saveMessage) return null;
  return (
    <aside
      className="ocean-connectivity"
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      {lines.map(({key, text}) => (
        <p key={key} lang={I18n.getMessageLocale(key)}>
          {text}
        </p>
      ))}
      {saveMessage && (
        <p lang={I18n.getMessageLocale(saveMessage)}>{I18n.t(saveMessage)}</p>
      )}
    </aside>
  );
}
