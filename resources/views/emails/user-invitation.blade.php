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
        .container {
            max-width: 600px;
            margin: 20px auto;
            background-color: #ffffff;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .header {
            text-align: center;
            border-bottom: 1px solid #eeeeee;
            padding-bottom: 20px;
            margin-bottom: 20px;
        }
        .logo {
            font-size: 24px;
            font-weight: bold;
            color: #4F46E5; /* Indigo-600 to match app theme */
        }
        .content {
            line-height: 1.6;
        }
        .details-box {
            background-color: #f9fafb;
            border: 1px solid #e5e7eb;
            border-radius: 6px;
            padding: 15px;
            margin: 20px 0;
        }
        .detail-item {
            margin-bottom: 8px;
        }
        .detail-label {
            font-weight: bold;
            color: #555;
            width: 80px;
            display: inline-block;
        }
        .button-container {
            text-align: center;
            margin: 30px 0;
        }
        .button {
            background-color: #4F46E5;
            color: #ffffff !important;
            padding: 12px 24px;
            text-decoration: none;
            border-radius: 4px;
            font-weight: bold;
            display: inline-block;
        }
        .button:hover {
            background-color: #4338ca;
        }
        .footer {
            margin-top: 30px;
            text-align: center;
            font-size: 12px;
            color: #999;
            border-top: 1px solid #eeeeee;
            padding-top: 20px;
        }
        .expiry-note {
            color: #e11d48; /* Rose-600 */
            font-size: 13px;
            margin-top: 10px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">Interlace CRM</div>
        </div>
        <div class="content">
            <p>Hello <strong>{{ $user->name }}</strong>,</p>
            
            <p>You have been invited to join the Interlace CRM team. We are excited to have you on board!</p>
            
            <p>Here are your account details:</p>
            
            <div class="details-box">
                <div class="detail-item">
                    <span class="detail-label">Role:</span> {{ $roleName }}
                </div>
                <div class="detail-item">
                    <span class="detail-label">Position:</span> {{ $user->title ?? 'N/A' }}
                </div>
                <div class="detail-item">
                    <span class="detail-label">Branch:</span> {{ $branchName }}
                </div>
                <div class="detail-item">
                    <span class="detail-label">Email:</span> {{ $user->email }}
                </div>
            </div>

            <div class="button-container">
                <a href="{{ $url }}" class="button">Accept Invitation & Set Password</a>
                <p class="expiry-note">This link is valid for 12 hours.</p>
            </div>

            <p>If you did not expect this invitation, you can safely ignore this email.</p>
        </div>
        <div class="footer">
            &copy; {{ date('Y') }} Interlace CRM. All rights reserved.
        </div>
    </div>
</body>
</html>
