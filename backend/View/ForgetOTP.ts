import { escapeHtml } from '../Utils/escapeHtml';

export const ForgetOTPTemplate = (OTP: string, firstName: string | undefined, lastName: string | undefined) => {
    return `<!DOCTYPE html>
    <html lang="en">
    
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Document</title>
        <style>
            * {
                padding: 0;
            }
    
            .headingText {
                background-image: radial-gradient(circle farthest-corner at 10% 20%, rgba(255, 209, 67, 1) 0%, rgba(255, 145, 83, 1) 90%);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                font-size: 42px;
                font-weight: 600;
                padding: 20px;
            }
    
            .headerClass {
                width: 500px;
                margin-left: auto;
                margin-right: auto;
                display: flex;
            }
    
            .container {
                width: 500px;
                height: max-content;
                margin-left: auto;
                margin-right: auto;
                background-color: black;
                padding-bottom: 20px;
            }
    
            .linkedInHeder {
                height: 50px;
            }
    
            .logo {
                padding-top: 20px;
                padding-left: 50px;
            }
    
            .userBlock {
                color: white;
                padding-top: 22px;
                font-size: 30px;
                display: flex;
                padding-right: 50px;
                padding-left: 150px;
            }
    
            .userImage {
                width: 50px;
                height: 50px;
                border-radius: 50%;
            }
    
            .userText {
                padding-top: 11px;
                padding-right: 10px;
                font-size: 25px;
            }
    
            .mailText {
                color: white;
                padding-left: 50px;
            }
    
            .div1 {
                font-size: 20px;
            }
    
            .div2 {
                padding-top: 10px;
                font-size: 15px;
            }
    
            .OTPdiv {
                padding-top: 30px;
                font-size: 30px;
                font-weight: 600;
            }
    
            .div3 {
                padding-top: 30px;
                font-size: 15px;
            }
    
            .div4 {
                padding-top: 5px;
            }
    
            @media screen and (max-width:320px) {
                .container {
                    width: 100px;
                }
    
                .headerClass {
                    width: 200px;
                }
    
                .mailText {
                    padding-left: 10px;
                }
    
                .logo {
                    padding-left: 10px;
                }
    
                .userBlock {
                    padding-right: 10px;
                    padding-left: 80px;
                }
            }
    
            @media screen and (max-width:375px) {
                .container {
                    width: 300px;
                }
    
                .headerClass {
                    width: 100%;
                }
    
                .logo {
                    padding-left: 10px;
                }
    
                .userBlock {
                    padding-right: 10px;
                    padding-left: 80px;
                }
    
                .mailText {
                    padding-left: 10px;
                }
            }
    
            @media screen and (max-width:425px) {
                .container {
                    width: 400px;
                }
    
                .headerClass {
                    width: 100%;
                }
    
                .logo {
                    padding-left: 10px;
                }
    
                .mailText {
                    padding-left: 20px;
                }
    
                .userBlock {
                    padding-right: 10px;
                    padding-left: 65px;
                }
    
                .headingText {
                    font-size: 34px;
                }
            }
        </style>
    </head>
    
    <body>
        <div class="container">
            <!--div for header  -->
            <div class="headingText">Inventory Management System</div>
    
            <hr>
    
            <div class="mailText">
                <div class="div1">
                    Hi ${escapeHtml(firstName)} ${escapeHtml(lastName)},
                </div>
    
                <div class="div2">
                    We received a request to reset the password for your account.
                </div>
    
                <div class="OTPdiv">
                    ${escapeHtml(OTP)}
                </div>
    
                <div class="div3">
                    Enter this code to reset the password.
                </div>
    
                <div class="div4">
                    Thanks for helping us keep your account secure.
                </div>
            </div>
        </div>
    </body>
    
    </html>`
}
