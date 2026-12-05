import type { DeploymentEntry, FinalStatus, UserPreferences } from '../shared/types';
import { DeploymentStatus, DeploymentType, LogEvent, LogSource } from '../shared/types';
import { t, i18nReady } from '../shared/i18n';
import { STATUS_COLORS } from '../shared/status-style';
import { debugLog } from './debug-log';

const PREF_KEY_MAP = {
  [DeploymentStatus.Success]:      'notifySuccess',
  [DeploymentStatus.Warning]:      'notifyWarning',
  [DeploymentStatus.Error]:        'notifyError',
  [DeploymentStatus.Intervention]: 'notifyIntervention',
  [DeploymentStatus.Unknown]:      'notifyUnknown',
} as const satisfies Record<FinalStatus, keyof UserPreferences>;

const BADGE_CONFIG = {
  [DeploymentStatus.Success]:      { text: '✓', color: STATUS_COLORS[DeploymentStatus.Success] },
  [DeploymentStatus.Warning]:      { text: '!', color: STATUS_COLORS[DeploymentStatus.Warning] },
  [DeploymentStatus.Error]:        { text: '!', color: STATUS_COLORS[DeploymentStatus.Error] },
  [DeploymentStatus.Intervention]: { text: '!', color: STATUS_COLORS[DeploymentStatus.Intervention] },
  [DeploymentStatus.Unknown]:      { text: '?', color: STATUS_COLORS[DeploymentStatus.Unknown] },
} as const satisfies Record<FinalStatus, { text: string; color: string }>;

const TYPE_KEY: Record<string, string> = {
  [DeploymentType.eSpace]:             'notif_type_module',
  [DeploymentType.Solution]:           'notif_type_solution',
  [DeploymentType.Application]:        'notif_type_application',
  [DeploymentType.LifeTimeDeployment]: 'notif_type_lifetime',
};

const ACTION_KEY: Record<string, string> = {
  [DeploymentType.eSpace]:             'notif_action_publish',
  [DeploymentType.Solution]:           'notif_action_publish',
  [DeploymentType.Application]:        'notif_action_publish',
  [DeploymentType.LifeTimeDeployment]: 'notif_action_deployment',
};

const STATUS_KEY: Record<FinalStatus, string> = {
  [DeploymentStatus.Success]:      'notif_status_successful',
  [DeploymentStatus.Warning]:      'notif_status_warnings',
  [DeploymentStatus.Error]:        'notif_status_errors',
  [DeploymentStatus.Intervention]: 'notif_status_intervention',
  [DeploymentStatus.Unknown]:      'notif_status_unknown',
};

export function updateBadge(status: FinalStatus): void {
  const { text, color } = BADGE_CONFIG[status];
  chrome.action.setBadgeText({ text });
  chrome.action.setBadgeBackgroundColor({ color });
}

export function clearBadge(): void {
  chrome.action.setBadgeText({ text: '' });
}

export async function createNotification(entry: DeploymentEntry, prefs: UserPreferences): Promise<void> {
  const status = entry.status as FinalStatus;
  if (!prefs.notificationsEnabled || !prefs[PREF_KEY_MAP[status]]) {
    debugLog(LogSource.Background, LogEvent.NotificationSuppressed, {
      status,
      reason: prefs.notificationsEnabled ? `${PREF_KEY_MAP[status]} is off` : 'all notifications off',
    });
    return;
  }
  await i18nReady();
  const typeLabel   = t(TYPE_KEY[entry.type]   ?? 'notif_type_application');
  const action      = t(ACTION_KEY[entry.type]  ?? 'notif_action_deployment');
  const statusLabel = t(STATUS_KEY[status]);
  const name        = entry.name        ?? t('notif_name_unknown');
  const environment = entry.environment ?? t('notif_env_unknown');
  const options: chrome.notifications.NotificationOptions<true> = {
    type:               'basic',
    iconUrl:            'icons/icon-48.png',
    title:              `${typeLabel} ${action} ${statusLabel}`,
    message:            t('notif_message', { name, environment, time: new Date(entry.timestamp).toLocaleTimeString() }),
    requireInteraction: false,
  };
  chrome.notifications.create(`deployment-${entry.id}`, options);
  debugLog(LogSource.Background, LogEvent.NotificationShown, { title: options.title, message: options.message });
}
