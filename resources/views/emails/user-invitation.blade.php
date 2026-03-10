<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Invitation to join Interlace CRM</title>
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
            text-align: left; /* Default left alignment for text flow, centered elements will override */
        }
        .logo-container {
            text-align: right; /* Logo on right */
            margin-bottom: 40px;
        }
        .logo {
            height: 32px; /* Logo height */
        }
        h1 {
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
            padding: 12px 0;
            text-decoration: none;
            border-radius: 6px;
            font-weight: 500;
            display: inline-block;
            width: 100%; /* Wide button */
            text-align: center;
            font-size: 15px;
        }
        .button:hover {
            background-color: #5a52d5;
        }
        .details-box {
            font-size: 13px;
            color: #4B5563;
            background-color: #F9FAFB;
            padding: 15px;
            border-radius: 6px;
            margin-bottom: 20px;
        }
        .divider {
            border-top: 1px solid #E5E7EB; /* Gray-200 */
            margin: 32px 0;
        }
        .note {
            font-size: 13px;
            color: #4B5563; /* Gray-600 */
        }
        .footer {
            margin-top: 30px;
            font-size: 12px;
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
                    <!-- <img src="{{ asset('Assets/img/interlace-logo.svg') }}" alt="Interlace Studies" class="logo"> -->
                    <img src="https://interlace.com.au/wp-content/themes/aus-consultancy/assets/img/logo/copywrite_logo_interlace.png" alt="Interlace Studies" class="logo" border="0" style="height: 32px; display: inline-block; border: none; outline: none; text-decoration: none; pointer-events: none; user-select: none; -webkit-user-drag: none;">
                </div>

                <!-- Greeting -->
                <h1>Hello, {{ $user->name }}!</h1>

                <!-- Body -->
                <p><strong>Admin CRM</strong> has invited you to collaborate on the <strong>Admin/CRM project</strong>.</p>
                
                <!-- Details (Retained as requested) -->
                <div class="details-box">
                    <strong>Details:</strong><br>
                    Role: {{ $roleName }}<br>
                    Position: {{ $user->title ?? 'N/A' }}<br>
                    Branch: {{ $branchName }}<br>
                    Email: {{ $user->email }}
                </div>

                <!-- CTA Button -->
                <div class="cta-container">
                    <a href="{{ $url }}" class="button">Accept</a>
                </div>

                <!-- Divider -->
                <div class="divider"></div>

                <!-- Note -->
                <p class="note">
                    Note: If you were not expecting this invitation, you can ignore this email.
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
