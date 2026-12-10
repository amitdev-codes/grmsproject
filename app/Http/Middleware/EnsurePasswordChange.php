<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Modules\Setting\Services\AuthenticationSecurityPolicy;
use Symfony\Component\HttpFoundation\Response;

class EnsurePasswordChange
{
    private const ALLOWED_ROUTES = [
        'auth.password.change-required',
        'user-password.update',
        'logout',
        'verification.notice',
        'verification.verify',
        'verification.send',
    ];

    public function __construct(
        private readonly AuthenticationSecurityPolicy $passwordPolicy,
    ) {}

    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (
            $user instanceof User
            && ! $request->routeIs(...self::ALLOWED_ROUTES)
            && $this->passwordPolicy->requiresPasswordChange($user)
        ) {
            if ($request->expectsJson()) {
                return response()->json([
                    'message' => __('Change your password to continue.'),
                ], 423);
            }

            return redirect()->route('auth.password.change-required');
        }

        return $next($request);
    }
}
