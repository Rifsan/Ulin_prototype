<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AuthController extends Controller
{
    private const ALLOWED_ROLES = ['warga', 'petugas', 'verifikator', 'admin_instansi', 'koordinator', 'admin_ulin'];

    public function login(Request $request): JsonResponse
    {
        $identifier = mb_strtolower(trim((string) $request->input('identifier', $request->input('email', ''))));
        $password = (string) $request->input('password', '');

        if ($identifier === '' || $password === '') {
            return response()->json(['error' => 'Email/username dan kata sandi wajib diisi.'], 422);
        }

        $user = User::whereRaw('LOWER(email) = ?', [$identifier])
            ->orWhereRaw('LOWER(username) = ?', [$identifier])
            ->first();

        if (!$user || !Hash::check($password, $user->password)) {
            return response()->json(['error' => 'Email/username atau kata sandi salah.'], 401);
        }

        return response()->json([
            'ok' => true,
            'user' => $this->presentUser($user),
        ]);
    }

    public function register(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'min:3', 'max:100'],
            'username' => ['required', 'string', 'alpha_dash', 'min:3', 'max:40', 'unique:users,username'],
            'email' => ['required', 'email', 'max:120', 'unique:users,email'],
            'password' => ['required', 'string', 'min:6', 'max:100'],
            'password_confirmation' => ['nullable', 'same:password'],
            'role' => ['nullable', 'string', Rule::in(self::ALLOWED_ROLES)],
        ], [
            'username.unique' => 'Username sudah dipakai, silakan pilih lain.',
            'email.unique' => 'Email sudah terdaftar.',
            'password_confirmation.same' => 'Konfirmasi kata sandi tidak cocok.',
        ]);

        $user = User::create([
            'name' => trim($validated['name']),
            'username' => mb_strtolower(trim($validated['username'])),
            'email' => mb_strtolower(trim($validated['email'])),
            'password' => $validated['password'],
            'role' => $validated['role'] ?? 'warga',
            'provider' => null,
        ]);

        return response()->json([
            'ok' => true,
            'user' => $this->presentUser($user),
        ], 201);
    }

    public function social(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'provider' => ['required', 'string', Rule::in(['google', 'facebook'])],
            'email' => ['nullable', 'email', 'max:120'],
            'name' => ['nullable', 'string', 'min:2', 'max:100'],
            'role' => ['nullable', 'string', Rule::in(self::ALLOWED_ROLES)],
        ]);

        $provider = $validated['provider'];
        $email = isset($validated['email'])
            ? mb_strtolower(trim($validated['email']))
            : "{$provider}.demo@ulin.samarinda.go.id";
        $name = isset($validated['name'])
            ? trim($validated['name'])
            : ($provider === 'google' ? 'Pengguna Google Demo' : 'Pengguna Facebook Demo');
        $role = $validated['role'] ?? 'warga';

        $user = User::firstOrCreate(
            ['email' => $email],
            [
                'name' => $name,
                'username' => $provider.'_'.Str::lower(Str::random(5)),
                'password' => Str::random(24),
                'role' => $role,
                'provider' => $provider,
            ]
        );

        if ($user->provider !== $provider) {
            $user->provider = $provider;
            $user->save();
        }

        return response()->json([
            'ok' => true,
            'user' => $this->presentUser($user),
            'provider' => $provider,
            'demoSocial' => true,
        ]);
    }

    public function logout(): JsonResponse
    {
        return response()->json(['ok' => true]);
    }

    private function presentUser(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'username' => $user->username,
            'email' => $user->email,
            'role' => $user->role,
            'provider' => $user->provider,
        ];
    }
}
