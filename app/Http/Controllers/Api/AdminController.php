<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\EmergencyRequest;
use App\Models\Resource;
use App\Models\User;
use App\Services\UrgencyCalculator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AdminController extends Controller
{
    private const ALLOWED_ROLES = ['warga', 'petugas', 'verifikator', 'admin_instansi', 'koordinator', 'admin_ulin'];

    private function guard(Request $request): ?JsonResponse
    {
        $roleId = (string) ($request->query('roleId') ?? $request->input('roleId') ?? '');
        if (!in_array($roleId, ['admin_ulin', 'koordinator'], true)) {
            return response()->json([
                'error' => 'Akses Admin ULIN hanya untuk peran Admin ULIN atau Koordinator.',
            ], 403);
        }

        return null;
    }

    public function overview(Request $request): JsonResponse
    {
        if ($denied = $this->guard($request)) {
            return $denied;
        }

        $users = User::all();
        $requests = EmergencyRequest::all();
        $resources = Resource::all();
        $active = $requests->whereNotIn('status', ['SELESAI', 'DITOLAK']);

        $usersByRole = [];
        foreach (self::ALLOWED_ROLES as $role) {
            $usersByRole[$role] = $users->where('role', $role)->count();
        }

        return response()->json([
            'usersTotal' => $users->count(),
            'usersByRole' => $usersByRole,
            'ticketsTotal' => $requests->count(),
            'ticketsActive' => $active->count(),
            'ticketsCritical' => $active->where('urgency_level', 'KRITIS')->count(),
            'ticketsOverdue' => $active->filter(
                fn ($r) => UrgencyCalculator::getSlaInfo($r->created_at, $r->sla_hours, $r->status)['overdue']
            )->count(),
            'lowStock' => $resources->filter(
                fn ($r) => $r->capacity > 0 && $r->stock / $r->capacity <= 0.3
            )->count(),
            'chatbotMode' => config('services.nine_router.api_key') ? 'Aktif (API)' : 'Mode Standar',
            'dbDriver' => config('database.default'),
        ]);
    }

    public function users(Request $request): JsonResponse
    {
        if ($denied = $this->guard($request)) {
            return $denied;
        }

        $users = User::orderByDesc('id')
            ->get(['id', 'name', 'username', 'email', 'role', 'provider', 'created_at']);

        return response()->json($users);
    }

    public function storeUser(Request $request): JsonResponse
    {
        if ($denied = $this->guard($request)) {
            return $denied;
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'min:3', 'max:100'],
            'username' => ['required', 'string', 'alpha_dash', 'min:3', 'max:40', 'unique:users,username'],
            'email' => ['required', 'email', 'max:120', 'unique:users,email'],
            'role' => ['required', 'string', Rule::in(self::ALLOWED_ROLES)],
            'password' => ['required', 'string', 'min:6', 'max:100'],
        ]);

        $user = User::create([
            'name' => trim($validated['name']),
            'username' => mb_strtolower(trim($validated['username'])),
            'email' => mb_strtolower(trim($validated['email'])),
            'role' => $validated['role'],
            'password' => $validated['password'],
            'provider' => null,
        ]);

        return response()->json([
            'ok' => true,
            'user' => $user->only(['id', 'name', 'username', 'email', 'role', 'provider', 'created_at']),
        ], 201);
    }

    public function updateUser(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guard($request)) {
            return $denied;
        }

        $user = User::find($id);
        if (!$user) {
            return response()->json(['error' => 'Pengguna tidak ditemukan.'], 404);
        }

        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'min:3', 'max:100'],
            'role' => ['sometimes', 'string', Rule::in(self::ALLOWED_ROLES)],
        ]);

        if (isset($validated['name'])) {
            $user->name = trim($validated['name']);
        }
        if (isset($validated['role'])) {
            if ($user->role === 'admin_ulin' && $validated['role'] !== 'admin_ulin' && User::where('role', 'admin_ulin')->count() <= 1) {
                return response()->json(['error' => 'Minimal harus ada 1 akun Admin ULIN aktif.'], 400);
            }
            $user->role = $validated['role'];
        }
        $user->save();

        return response()->json([
            'ok' => true,
            'user' => $user->only(['id', 'name', 'username', 'email', 'role', 'provider', 'created_at']),
        ]);
    }

    public function destroyUser(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guard($request)) {
            return $denied;
        }

        $user = User::find($id);
        if (!$user) {
            return response()->json(['error' => 'Pengguna tidak ditemukan.'], 404);
        }
        if ($user->role === 'admin_ulin' && User::where('role', 'admin_ulin')->count() <= 1) {
            return response()->json(['error' => 'Tidak dapat menghapus akun Admin ULIN terakhir.'], 400);
        }

        $user->delete();

        return response()->json(['ok' => true]);
    }
}
