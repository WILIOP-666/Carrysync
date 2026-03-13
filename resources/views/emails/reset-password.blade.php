<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Reset Password</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            background-color: #f4f4f4;
            margin: 0;
            padding: 0;
            color: #333;
        }
        .wrapper {
            width: 100%;
            background-color: #f3f4f6; /* Gray-100 */
            padding: 40px 0;
        }
        .container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            border-radius: 8px; /* Slightly rounded corners */
            overflow: hidden; /* For header strip */
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
        }
        .header-strip {
            background-color: #6C63FF; /* Purple matching reference */
            height: 48px; /* Approximate height */
            width: 100%;
        }
        .content {
            padding: 40px 50px;
            text-align: left; /* Default left alignment for text flow */
        }
        .logo-container {
            text-align: right; /* Logo on right */
            margin-bottom: 40px;
        }
        .logo {
            height: 32px; /* Logo height */
        }
        h2 {
            font-size: 20px;
            font-weight: bold;
            color: #111827; /* Gray-900 */
            margin-bottom: 24px;
        }
        p {
            font-size: 14px;
            color: #374151; /* Gray-700 */
            line-height: 1.6;
            margin-bottom: 24px;
        }
        .cta-container {
            text-align: center;
            margin: 32px 0;
        }
        .button {
            background-color: #6C63FF; /* Purple matching reference */
            color: #ffffff !important;
            padding: 12px 24px;
            text-decoration: none;
            border-radius: 6px;
            font-weight: 500;
            display: inline-block;
            font-size: 15px;
        }
        .button:hover {
            background-color: #5a52d5;
        }
        .footer {
            margin-top: 30px;
            font-size: 14px;
            color: #111827; /* Gray-900 */
        }
        .footer strong {
            font-weight: bold;
            display: block;
            margin-top: 5px;
        }
        .copyright {
            text-align: center;
            font-size: 10px;
            color: #9CA3AF; /* Gray-400 */
            padding: 20px;
            background-color: #f3f4f6;
        }
        .break-link {
            word-break: break-all;
            color: #3B82F6;
            text-decoration: underline;
        }
    </style>
</head>
<body>
    <div class="wrapper">
        <div class="container">
            <!-- Header Strip -->
            <div class="header-strip"></div>
            
            <div class="content">
                <!-- Logo -->
                <div class="logo-container">
                     <img src="https://interlace.com.au/wp-content/themes/aus-consultancy/assets/img/logo/copywrite_logo_interlace.png" alt="Interlace Studies" class="logo" border="0" style="height: 32px; display: inline-block; border: none; outline: none; text-decoration: none; pointer-events: none; user-select: none; -webkit-user-drag: none;">
                </div>

                <!-- Greeting -->
                <h2>Hello, {{ $user->name }}!</h2>

                <!-- Body -->
                <p>
                    You are receiving this email because we received a password reset request for your account.
                </p>
                
                <p>
                    This password reset link will expire in <strong>60 minutes</strong> after this email was sent.
                </p>
                
                <p>
                    If you did not request a password reset, no further action is required.
                </p>

                <!-- CTA Button -->
                <div class="cta-container">
                    <a href="{{ $url }}" class="button">Reset My Password</a>
                </div>

                <!-- Fallback Link -->
                <p style="margin-top: 30px;">
                    If you’re having trouble clicking the “Reset Password” button, copy and paste the URL below to your web browser:
                </p>
                <p>
                    <a href="{{ $url }}" class="break-link">{{ $url }}</a>
                </p>

                <!-- Footer Sign-off -->
                <div class="footer">
                    Best Regards,
                    <strong>CRM Management</strong>
                </div>
            </div>

            <!-- Copyright -->
            <div class="copyright">
                &copy; {{ date('Y') }} CRM Dashboard Interlace Studies. All rights reserved.
            </div>
        </div>
    </div>
</body>
</html>
