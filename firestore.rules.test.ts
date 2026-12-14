/**
 * Firestore Security Rules — Dirty Dozen Verification Suite (Forja Gym)
 * Run against Firebase Emulator with @firebase/rules-unit-testing when emulators are available.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  actor: { uid: string; email: string; email_verified: boolean };
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Role self-escalation on user create',
    actor: { uid: 'stu1', email: 'stu1@example.com', email_verified: true },
    operation: 'create',
    path: 'users/stu1',
    payload: {
      uid: 'stu1',
      name: 'Hacker',
      email: 'stu1@example.com',
      role: 'coach',
      unit: 'kg',
      days: 30,
      price: 0,
      method: 'Efectivo',
      plan: '',
      phone: '',
      lastPaymentDate: '',
      createdDate: '2026-12-12',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Student self-tampering membership billing date',
    actor: { uid: 'stu1', email: 'stu1@example.com', email_verified: true },
    operation: 'update',
    path: 'users/stu1',
    payload: { lastPaymentDate: '2099-12-31', days: 999 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Shadow/ghost field injection on profile update',
    actor: { uid: 'stu1', email: 'stu1@example.com', email_verified: true },
    operation: 'update',
    path: 'users/stu1',
    payload: { unit: 'lb', isVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Cross-user PII read on /users/{otherUid}',
    actor: { uid: 'stu1', email: 'stu1@example.com', email_verified: true },
    operation: 'get',
    path: 'users/stu2',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Email spoofing with email_verified=false for admin email',
    actor: { uid: 'spoof', email: 'cris.dev.update@gmail.com', email_verified: false },
    operation: 'create',
    path: 'plans/plan1',
    payload: { name: 'Free Forever', days: 365, price: 0, createdBy: 'spoof' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Orphaned class booking for non-existent parent class',
    actor: { uid: 'stu1', email: 'stu1@example.com', email_verified: true },
    operation: 'create',
    path: 'classes/nonexistent_class/bookings/stu1_2026-12-12',
    payload: {
      classId: 'nonexistent_class',
      userId: 'stu1',
      userName: 'Alumno 1',
      date: '2026-12-12',
      status: 'reserved',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Identity spoofing in workout log userId',
    actor: { uid: 'stu1', email: 'stu1@example.com', email_verified: true },
    operation: 'create',
    path: 'users/stu1/workoutLogs/log1',
    payload: {
      userId: 'stu2',
      exerciseKey: 'press de banca',
      exerciseName: 'Press de banca',
      date: '2026-12-12',
      sets: [{ w: 60, r: 8 }],
      maxWeight: 60,
      rpe: 8,
      note: '',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Client-forged timestamp on check-in',
    actor: { uid: 'stu1', email: 'stu1@example.com', email_verified: true },
    operation: 'create',
    path: 'users/stu1/checkins/2026-12-12',
    payload: {
      userId: 'stu1',
      date: '2026-12-12',
      createdAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Non-atomic likesCount increment without creating like doc',
    actor: { uid: 'stu1', email: 'stu1@example.com', email_verified: true },
    operation: 'update',
    path: 'posts/post1',
    payload: { likesCount: 999 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Path variable ID poisoning (>128 chars or illegal chars)',
    actor: { uid: 'stu1', email: 'stu1@example.com', email_verified: true },
    operation: 'create',
    path: 'users/stu1/workoutLogs/' + 'a'.repeat(160),
    payload: {
      userId: 'stu1',
      exerciseKey: 'sentadilla',
      exerciseName: 'Sentadilla',
      date: '2026-12-12',
      sets: [{ w: 80, r: 5 }],
      maxWeight: 80,
      rpe: 8,
      note: '',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Value poisoning on whitelisted profile update field',
    actor: { uid: 'stu1', email: 'stu1@example.com', email_verified: true },
    operation: 'update',
    path: 'users/stu1',
    payload: { name: 'x'.repeat(200), unit: 12345 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Unbounded or malformed sets array on workout log',
    actor: { uid: 'stu1', email: 'stu1@example.com', email_verified: true },
    operation: 'create',
    path: 'users/stu1/workoutLogs/log_bad_sets',
    payload: {
      userId: 'stu1',
      exerciseKey: 'sentadilla',
      exerciseName: 'Sentadilla',
      date: '2026-12-12',
      sets: ['not-a-set-map'],
      maxWeight: 80,
      rpe: 8,
      note: '',
    },
    expected: 'PERMISSION_DENIED',
  },
];
