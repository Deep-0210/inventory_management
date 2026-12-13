import { escapeHtml } from '../Utils/escapeHtml';

export const SendStockResponse = (firstName: string, lastName: string, productName: string, productPrice: string, productQuantity: string, status: string) => {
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
    
            .userName{
                font-weight: 600;
                font-size: 30px;
                padding-bottom: 20px;
                padding-top: 20px;
            }
    
            .headingText {
                background-image: radial-gradient(circle farthest-corner at 10% 20%, rgba(255, 209, 67, 1) 0%, rgba(255, 145, 83, 1) 90%);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                font-size: 32px;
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
                padding-left: 75px;
                padding-right: 10px;
                font-size: 25px;
            }
    
            .mailText {
                color: white;
                padding-left: 50px;
            }
    
            .div1 {
                font-size: 20px;
                padding-top: 10px;
            }
    
            .div2 {
                margin-top: 20px;
                font-size: 25px;
            }
    
            .requestData {
                margin-left:50px;
                padding-top: 30px;
                font-size: 24px;
                font-weight: 600;
            }
            
            .bottomLine{
                margin-top:30px;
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
                
                .requestData{
                    margin-left:0px;
                }
    
                .headingText{
                    font-size: 24px;
                }
            }
    
            @media screen and (max-width:375px) {
                .container {
                    width: 350px;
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
                    width: 350px;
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
            }
        </style>
    </head>
    
    <body>
        <div class="container">
            <div class="headingText">Inventory Management System</div>
    
            <hr>
    
            <div class="mailText">
    
                <div class="userName">Hello ${escapeHtml(firstName)} ${escapeHtml(lastName)} ......</div>
    
                <div class="div2">
                    Responded Data
                </div>
    
                <div class="requestData">
                    Product-name: ${escapeHtml(productName)}
                    <br>
                    Product-price: ${escapeHtml(productPrice)}
                    <br>
                    Product-quantity: ${escapeHtml(productQuantity)}
                    <br>
                    Status: ${escapeHtml(status)}
                </div>
            </div>
            <div class="bottomLine">
                 <hr>
            </div>
        </div>
    </body>
    
    </html>`
}
