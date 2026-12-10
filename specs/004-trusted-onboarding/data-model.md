# Data Model: Onboarding That Earns Trust

## ReadinessItem

`src/domain/readiness.ts`. A pure type with no React and no native imports.

| Field | Type | Rule |
|---|---|---|
| `id` | `'notifications' \| 'channel' \| 'exactAlarm' \| 'battery' \| 'maker'` | One of each at most |
| `state` | `'ready' \| 'notReady' \| 'check' \| 'notApplicable'` | `check` only for `maker` (research Decision 4) |
| `fix` | `'requestNotifications' \| 'openNotificationSettings' \| 'openChannelSettings' \| 'openAlarmSettings' \| 'requestBatteryExemption' \| 'openMakerSettings' \| null` | `null` when `state` is `ready` or `notApplicable` |

Titles, reasons and steps are not stored on the item. They come from `READINESS_MESSAGES`
in `src/i18n/tr.ts`, keyed by `id` and maker family.

## ReadinessInput

The raw facts read from the device. `evaluateReadiness(input)` turns them into
`ReadinessItem[]`. It is pure and unit-tested.

| Field | Type |
|---|---|
| `notificationsAuthorized` | `boolean` |
| `canAskNotifications` | `boolean`. False once Android stops showing the dialog. |
| `channelBlocked` | `boolean` |
| `exactAlarmAllowed` | `boolean`. True on APIs without the setting. |
| `batteryOptimized` | `boolean`. True means KalkKıl is still optimised (not ready). |
| `maker` | `MakerFamily` |
| `makerConfirmed` | `boolean`. The user tapped "Yaptım". |

Rules:
- `notifications`:
  - ready iff authorised;
  - otherwise the fix is `requestNotifications` when `canAskNotifications`, else
    `openNotificationSettings`.
- `channel`: `notApplicable` while `notifications` is not ready, since it cannot be judged.
  Otherwise ready iff not blocked, with fix `openChannelSettings`.
- `exactAlarm`: ready iff allowed, with fix `openAlarmSettings`.
- `battery`: ready iff not optimised, with fix `requestBatteryExemption`.
- `maker`:
  - `notApplicable` for `other`;
  - `ready` if confirmed;
  - else `check`, with fix `openMakerSettings`.
- `summary(items)`:
  - `'ready'` when there is no `notReady` and no `check`;
  - `'check'` when there is no `notReady` but there is a `check`;
  - else `'notReady'`, together with the count of `notReady` items.

## MakerFamily

`'xiaomi' | 'samsung' | 'huawei' | 'oppo' | 'vivo' | 'oneplus' | 'other'`, from
`makerFamily(manufacturer, brand)`. It is pure and tested:
- redmi, poco → xiaomi;
- honor → huawei;
- realme, oplus → oppo;
- iqoo → vivo.

## Stored keys (`src/services/storage.ts`)

| Key | Type | Meaning |
|---|---|---|
| `readiness.makerConfirmed` | `'true'` | The user confirmed the maker step |
| `readiness.noticeDismissedAt` | epoch ms | The Home notice is hidden until +7 days |
| `readiness.testAt` | epoch ms | Fire time of the pending scheduled test. Cleared when read after it has passed. |

`shouldShowHomeNotice(items, notificationsEnabled, dismissedAt, now)` returns true only when
both hold:
- `notificationsEnabled` is true, and some item is `notReady`;
- `dismissedAt` is undefined, or `now − dismissedAt ≥ 7 × 24 h`.

It is pure and tested.
