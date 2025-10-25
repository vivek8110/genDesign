"use client"

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { Loader2, ArrowLeft, Check } from "lucide-react";
import { forgetPassword } from "@/lib/auth-client";
import Link from "next/link";
import { toast } from "sonner";

export default function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) {
            toast.error('Please enter your email address');
            return;
        }

        setLoading(true);

        try {
            const response = await forgetPassword({
                email,
                redirectTo: `${window.location.origin}/reset-password`,
            });

            if (response.error) {
                toast.error(response.error.message || 'Failed to send reset email');
                setLoading(false);
                return;
            }

            setSuccess(true);
            toast.success('Password reset email sent! Check your inbox.');
        } catch (err: any) {
            toast.error(err.message || 'Failed to send reset email');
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
                        <CardTitle className="text-lg md:text-xl">Check your email</CardTitle>
                        <CardDescription className="text-xs md:text-sm">
                            We've sent a password reset link to {email}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4 text-center">
                            <p className="text-sm text-gray-600">
                                Didn't receive the email? Check your spam folder or try again.
                            </p>
                            <Link href="/login">
                                <Button variant="outline" className="w-full">
                                    <ArrowLeft className="mr-2 h-4 w-4" />
                                    Back to login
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
                    <CardTitle className="text-lg md:text-xl">Reset your password</CardTitle>
                    <CardDescription className="text-xs md:text-sm">
                        Enter your email and we'll send you a reset link
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="email">Email address</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="m@example.com"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={loading}
                            />
                        </div>

                        <Button
                            type="submit"
                            className="w-full"
                            disabled={loading || !email}
                        >
                            {loading ? (
                                <>
                                    <Loader2 size={16} className="animate-spin mr-2" />
                                    Sending...
                                </>
                            ) : (
                                'Send reset link'
                            )}
                        </Button>

                        <div className="text-center">
                            <Link href="/login" className="text-sm text-blue-500 hover:text-blue-600 inline-flex items-center">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to login
                            </Link>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
} 