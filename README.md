# GIFTORA – Gift Planning App (Android)

React Native + Expo + TypeScript + Supabase Android app for planning gifts, tracking budgets, and remembering occasions.

## Stack
- Expo SDK 58 / React Native 0.88 / React 19
- TypeScript (strict)
- Supabase (Auth, PostgreSQL, RLS)
- Expo Notifications (local reminders)
- React Navigation bottom tabs

## Exactly 5 Screens
1. **Login** - Supabase email/password auth (sign in/sign up in same screen)
2. **Dashboard** - welcome, budget summary, upcoming occasions, recent gifts, category summary
3. **Gift Ideas** - gift CRUD, category/recipient/occasion grouping, purchased toggle
4. **Occasions** - occasion CRUD, date picker, reminder scheduling via Expo Notifications
5. **Profile** - profile edit, budget management, logout

No extra screens. Forms use modals/bottom sheets within these screens.

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure Supabase
1. Create a Supabase project.
2. In Supabase SQL Editor, run the full script: `supabase/schema.sql`.
3. Copy `.env.example` to `.env` and fill values:
```env
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY
```
> Use only the **anon/public** key in the app. Never expose the service-role key.

### 3. Run
```bash
npx expo start
```
For native notification/dev-client features use a development build:
```bash
npx expo run:android
# or
npx eas-cli build --profile development --platform android
```

## Supabase Database
Run `supabase/schema.sql`. It creates:
- `profiles` - user profile (linked to `auth.users`)
- `gift_budgets` - per-user total budget
- `gifts` - gift ideas with estimated price, purchase status
- `occasions` - occasions with date, reminder preference

Includes: PK/FK, constraints, indexes, `updated_at` triggers, `handle_new_user` trigger, RLS policies, and grants. Users can only access their own rows.

## Notifications
- Uses `expo-notifications` for local scheduled reminders.
- Requests permission when enabling a reminder.
- Schedules at 9:00 AM local time, shifted by reminder preference (same day / 1 / 3 / 7 days before).
- Past reminder times are saved but not scheduled; user is informed.

## Android APK Build (EAS)
1. Install/login EAS:
```bash
npm install -g eas-cli
eas login
```
2. Configure project (sets EAS project ID in `app.json`):
```bash
eas build:configure
```
3. Build installable APK (preview profile):
```bash
eas build -p android --profile preview
```
4. For production AAB:
```bash
eas build -p android --profile production
```

`eas.json` includes a `preview` profile with `android.buildType=apk` for direct APK installation.

## Quality checks
```bash
npx tsc --noEmit
npx expo-doctor
```

## Security notes
- Supabase anon key only in client; RLS enforces per-user access.
- No service-role key in app.
- Input validation on all forms.
- Auth session persisted via AsyncStorage.
