<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="description" content="" />
    <meta http-equiv="X-UA-Compatible" content="IE=edge" />
    <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
    <title>Shivani Refrigerator</title>
    <link rel="icon" href="img/favicon.png" />
    <link rel="stylesheet" href="style.css" />
    <link rel="stylesheet" href="https://maxcdn.bootstrapcdn.com/font-awesome/4.5.0/css/font-awesome.min.css" />
    <style>
      .call-buton .cc-calto-action-ripple {
        z-index: 99;
        position: fixed;
        left: 25px;
        bottom: 6.5rem;
        background: #c7252b;
        width: 3rem;
        height: 3rem;
        padding: 0.5rem;
        border-radius: 100%;
        -webkit-box-sizing: border-box;
        box-sizing: border-box;
        color: #ffffff;
        -webkit-animation: cc-calto-action-ripple 0.6s linear infinite;
        animation: cc-calto-action-ripple 0.6s linear infinite;
        display: -webkit-box;
        display: -webkit-flex;
        display: -ms-flexbox;
        display: flex;
        justify-items: center;
        -webkit-box-align: center;
        -webkit-align-items: center;
        -ms-flex-align: center;
        align-items: center;
        text-decoration: none;
      }

      .call-buton .cc-calto-action-ripple i {
        -webkit-transition: 0.3s ease;
        transition: 0.3s ease;
        font-size: 40px;
      }

      .call-buton .cc-calto-action-ripple:hover i {
        -webkit-transform: rotate(135deg);
        transform: rotate(135deg);
      }

      @-webkit-keyframes cc-calto-action-ripple {
        0% {
          -webkit-box-shadow: 0 4px 10px #111428, 0 0 0 0 #c7252b,
            0 0 0 5px #c7252b, 0 0 0 10px #c7252b;
          box-shadow: 0 4px 10px #c7252b, 0 0 0 0 #c7252b, 0 0 0 5px #c7252b,
            0 0 0 10px #c7252b;
        }

        100% {
          -webkit-box-shadow: 0 4px 10px #c7252b, 0 0 0 5px #c7252b,
            0 0 0 10px #c7252b, 0 0 0 20px rgba(236, 139, 0, 0);
          box-shadow: 0 4px 10px #c7252b, 0 0 0 5px #c7252b, 0 0 0 10px #c7252b,
            0 0 0 20px rgba(236, 139, 0, 0);
        }
      }

      @keyframes cc-calto-action-ripple {
        0% {
          -webkit-box-shadow: 0 4px 10px #c7252b, 0 0 0 0 #c7252b,
            0 0 0 5px #c7252b, 0 0 0 10px #c7252b;
          box-shadow: 0 4px 10px #c7252b, 0 0 0 0 #c7252b, 0 0 0 5px #c7252b,
            0 0 0 10px #c7252b;
        }

        100% {
          -webkit-box-shadow: 0 4px 10px #c7252b, 0 0 0 5px #c7252b,
            0 0 0 10px #c7252b, 0 0 0 20px rgba(236, 139, 0, 0);
          box-shadow: 0 4px 10px #c7252b, 0 0 0 5px #c7252b, 0 0 0 10px #c7252b,
            0 0 0 20px rgba(236, 139, 0, 0);
        }
      }

      .float {
        position: fixed;
        width: 60px;
        height: 60px;
        bottom: 20px;
        left: 20px;
        background-color: #25d366;
        color: #fff;
        border-radius: 50px;
        text-align: center;
        font-size: 30px;
        box-shadow: 2px 2px 3px #999;
        z-index: 100;
      }

      .my-float {
        margin-top: 16px;
      }

      #gallery {
        padding-top: 0;
      }

      @media screen and (min-width: 991px) {
        #gallery {
          padding: 60px 30px 0 30px;
        }
      }

      .img-wrapper {
        position: relative;
        margin-top: 15px;
      }

      .img-wrapper img {
        width: 100%;
      }

      .img-overlay {
        background: rgb(0, 0, 0, 0.7);
        width: 100%;
        height: 100%;
        position: absolute;
        top: 0;
        left: 0;
        display: flex;
        justify-content: center;
        align-items: center;
        opacity: 0;
      }

      .img-overlay i {
        color: #fff;
        font-size: 3em;
      }

      #overlay {
        background: rgb(0, 0, 0);
        width: 100%;
        height: 100%;
        position: fixed;
        z-index: 9999;
        top: 0;
        left: 0;
        display: flex;
        justify-content: center;
        align-items: center;
      }

      #overlay img {
        margin: 0;
        width: 80%;
        height: auto;
      }

      @media screen and (min-width: 768px) {
        #overlay img {
          width: 60%;
        }
      }

      @media screen and (min-width: 1200px) {
        #overlay img {
          width: 50%;
        }
      }

      #nextButton {
        color: #fff;
        font-size: 2em;
        transition: opacity 0.8s;
      }

      #nextButton :hover {
        opacity: 0.7;
      }

      @media screen and (min-width: 768px) {
        #nextButton {
          font-size: 3em;
        }
      }

      #prevButton {
        color: #fff;
        font-size: 2em;
        transition: opacity 0.8s;
      }

      #prevButton :hover {
        opacity: 0.7;
      }

      @media screen and (min-width: 768px) {
        #prevButton {
          font-size: 3em;
        }
      }

      #exitButton {
        color: #fff;
        font-size: 2em;
        transition: opacity 0.8s;
        position: absolute;
        top: 15px;
        right: 15px;
      }

      #exitButton :hover {
        opacity: 0.7;
      }

      @media screen and (min-width: 768px) {
        #exitButton {
          font-size: 3em;
        }
      }
    </style>
  </head>
  <body>
    <!-- Preloader -->
    <div class="preloader d-flex align-items-center justify-content-center">
      <div class="lds-ellipsis">
        <div></div>
        <div></div>
        <div></div>
        <div></div>
      </div>
    </div>
    <!-- ##### Header Area Start ##### -->
    <header class="header-area">
      <!-- Top Header Area -->
      <div class="top-header-area">
        <div class="container h-100">
          <div class="row h-100 align-items-center">
            <div class="col-12 d-flex justify-content-between">
              <!-- Logo Area -->
              <div class="logo">
                <a href="index.php">
                  <img style="width: 150px" src="img/logo.png" alt="" />
                </a>
              </div>
              <!-- Top Contact Info -->
              <div class="top-contact-info d-flex align-items-center">
                <a href="#" data-toggle="tooltip" data-placement="bottom" title="Main Road Dariyapur, Near GST Office, Dariyapur, Najibabad, Bijnor, Uttar Pradesh, 246763">
                  <img src="img/core-img/placeholder.png" alt="" />
                  <span>Gandhivas-2, Opp. City Gold Cinema, Motera Stadium Road, Sabarmati, Ahmedabad - 380005</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- Navbar Area -->
      <div class="credit-main-menu" id="sticker">
        <div class="classy-nav-container breakpoint-off">
          <div class="container">
            <!-- Menu -->
            <nav class="classy-navbar justify-content-between" id="creditNav">
              <!-- Navbar Toggler -->
              <div class="classy-navbar-toggler">
                <span class="navbarToggler">
                  <span></span>
                  <span></span>
                  <span></span>
                </span>
              </div>
              <!-- Menu -->
              <div class="classy-menu">
                <!-- Close Button -->
                <div class="classycloseIcon">
                  <div class="cross-wrap">
                    <span class="top"></span>
                    <span class="bottom"></span>
                  </div>
                </div>
                <!-- Nav Start -->
                <div class="classynav">
                  <ul>
                    <li>
                      <a href="index.php">Home</a>
                    </li>
                    <li>
                      <a href="about.php">About Us</a>
                    </li>
                    <li>
                      <a href="#">Services</a>
                      <ul class="dropdown">
                        <li>
                          <a href="ac-repair-and-services.php">AC Repair And Services</a>
                        </li>
                        <li>
                          <a href="ac-installation-services.php">AC Installation Services</a>
                        </li>
                        <li>
                          <a href="ac-uninstallation-services.php">AC Uninstallation Services</a>
                        </li>
                        <li>
                          <a href="ac-gas-filling-services.php">AC Gas Filling Services</a>
                        </li>
                        <li>
                          <a href="ac-piping-services.php">AC Piping Services</a>
                        </li>
                        <li>
                          <a href="ac-amc-services.php">AC AMC Services</a>
                        </li>
                      </ul>
                    </li>
                    <li>
                      <a href="gallery.php">Gallery</a>
                    </li>
                    <li>
                      <a href="contact.php">Contact</a>
                    </li>
                  </ul>
                </div>
                <!-- Nav End -->
              </div>
              <!-- Contact -->
              <div class="contact">
                <a href="tel:+91-9328540387 ">
                  <img src="img/core-img/call2.png" alt="" /> +91-9328540387, +91-8401305454</a>
              </div>
            </nav>
          </div>
        </div>
      </div>
    </header>
    <!-- ##### Header Area End ##### -->