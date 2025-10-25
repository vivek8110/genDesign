"use client"

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useEffect, useState } from "react";
import { Loader2, Eye, EyeOff, Check } from "lucide-react";
import { resetPassword } from "@/lib/auth-client";
import Link from "next/link";
import { toast } from "sonner";
import { useRouter, useSearchParams } from "next/navigation";

export default function ResetPassword() {
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [token, setToken] = useState<string | null>(null);

    const router = useRouter();
    const searchParams = useSearchParams();

    useEffect(() => {
        // Supabase handles token validation automatically
        // The user should arrive here via the reset link from email
        const urlToken = searchParams.get('token');
        if (urlToken) {
            setToken(urlToken);
        }
    }, [searchParams]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        if (password.length < 8) {
            toast.error('Password must be at least 8 characters long');
            return;
        }

        setLoading(true);

        try {
            const response = await resetPassword({
                password: password,
            });

            if (response.error) {
                toast.error(response.error.message || 'Failed to reset password');
                setLoading(false);
                return;
            }

            setSuccess(true);
            toast.success('Password reset successfully!');

            // Redirect to login after a short delay
            setTimeout(() => {
                router.push('/login?reset=success');
            }, 2000);
        } catch (err: any) {
            toast.error(err.message || 'Failed to reset password');
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="flex justify-center items-center h-screen w-full">
                <Card className="max-w-md w-full">
                    <CardHeader className="text-center">
                        <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
                            <Check className="h-6 w-6 text-green-600" />
                        </div>
                        <CardTitle className="text-lg md:text-xl">Password Reset Successfully</CardTitle>
                        <CardDescription className="text-xs md:text-sm">
                            Your password has been updated. You can now login with your new password.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4 text-center">
                            <p className="text-sm text-gray-600">
                                Redirecting you to login page...
                            </p>
                            <Link href="/login">
                                <Button className="w-full">
                                    Go to Login
                                </Button>
                            </Link>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (!token) {
        return (
            <div className="flex justify-center items-center h-screen w-full">
                <Card className="max-w-md w-full">
                    <CardHeader>
                        <CardTitle className="text-lg md:text-xl text-center">Invalid Reset Link</CardTitle>
                        <CardDescription className="text-xs md:text-sm text-center">
                            This password reset link is invalid or has expired.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4 text-center">
                            <p className="text-sm text-gray-600">
                                Please request a new password reset link.
                            </p>
                            <Link href="/forgot-password">
                                <Button className="w-full">
                                    Request New Reset Link
                                </Button>
                            </Link>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="flex justify-center items-center h-screen w-full">
            <Card className="max-w-md w-full">
                <CardHeader>
                    <CardTitle className="text-lg md:text-xl">Set New Password</CardTitle>
                    <CardDescription className="text-xs md:text-sm">
                        Please enter your new password below
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="password">New Password</Label>
                            <div className="relative">
                                <Input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter new password"
                                    required
                                    minLength={8}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    disabled={loading}
                                />
                                <button
                                    type="button"
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-4 w-4 text-gray-400" />
                                    ) : (
                                        <Eye className="h-4 w-4 text-gray-400" />
                                    )}
                                </button>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="confirmPassword">Confirm New Password</Label>
                            <div className="relative">
                                <Input
                                    id="confirmPassword"
                                    type={showConfirmPassword ? "text" : "password"}
                                    placeholder="Confirm new password"
                                    required
                                    minLength={8}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    disabled={loading}
                                />
                                <button
                                    type="button"
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                >
                                    {showConfirmPassword ? (
                                        <EyeOff className="h-4 w-4 text-gray-400" />
                                    ) : (
                                        <Eye className="h-4 w-4 text-gray-400" />
                                    )}
                                </button>
                            </div>
                        </div>

                        {password && confirmPassword && password !== confirmPassword && (
                            <p className="text-sm text-red-600">Passwords do not match</p>
                        )}

                        {password && password.length < 8 && (
                            <p className="text-sm text-red-600">Password must be at least 8 characters long</p>
                        )}

                        <Button
                            type="submit"
                            className="w-full"
                            disabled={loading || !password || !confirmPassword || password !== confirmPassword || password.length < 8}
                        >
                            {loading ? (
                                <>
                                    <Loader2 size={16} className="animate-spin mr-2" />
                                    Resetting Password...
                                </>
                            ) : (
                                'Reset Password'
                            )}
                        </Button>

                        <div className="text-center">
                            <Link href="/login" className="text-sm text-blue-500 hover:text-blue-600">
                                Back to login
                            </Link>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
} 