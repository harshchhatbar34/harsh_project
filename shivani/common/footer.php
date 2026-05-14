    <!-- ##### Footer Area Start ##### -->
    <footer class="footer-area section-padding-100-0">
      <div class="container">
        <div class="row">
          <!-- Single Footer Widget -->
          <div class="col-12 col-sm-6 col-lg-3">
            <div class="single-footer-widget mb-100">
              <h5 class="widget-title">Contact Details</h5>
              <!-- Single News Area -->
              <div class="single-latest-news-area d-flex align-items-center">
                <div class="news-content">
                  <a href="#">Address</a>
                  <div>
                    <a href="#">Gandhivas-2, Opp. City Gold Cinema, Motera Stadium Road, Sabarmati, Ahmedabad - 380005</a>
                  </div>
                </div>
              </div>
              <div class="single-latest-news-area d-flex align-items-center">
                <div class="news-content">
                  <a href="tel:+91-9328540387">Phone</a>
                  <div>
                    <a href="tel:+91-9328540387">+91-9328540387, </a>
                  </div>
                </div>
              </div>
              <div class="single-latest-news-area d-flex align-items-center">
                <div class="news-content">
                  <a href="tel:+91-8401305454">Phone</a>
                  <div>
                    <a href="tel:+91-8401305454">+91-8401305454</a>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="col-12 col-sm-6 col-lg-3">
            <div class="single-footer-widget mb-100">
              <h5 class="widget-title">Quick Links</h5>
              <!-- Nav -->
              <nav>
                <ul>
                  <li>
                    <a href="index.php">Home</a>
                  </li>
                  <li>
                    <a href="about.php">About</a>
                  </li>
                  <li>
                    <a href="gallery.php">Gallery</a>
                  </li>
                  <li>
                    <a href="contact.php">Contact</a>
                  </li>
                </ul>
              </nav>
            </div>
          </div>
          <!-- Single Footer Widget -->
          <div class="col-12 col-sm-6 col-lg-3">
            <div class="single-footer-widget mb-100">
              <h5 class="widget-title">Services</h5>
              <!-- Nav -->
              <nav>
                <ul>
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
              </nav>
            </div>
          </div>
          <!-- Single Footer Widget -->
          <div class="col-12 col-sm-6 col-lg-3">
            <div class="single-footer-widget mb-100">
              <h5 class="widget-title">We are -</h5>
              <img style="
                  width: 100%;
                  height: auto;
                  background: #ffffff;
                  border-radius: 10px;
                  padding: 20px;
                " src="img/logo.png" alt="" />
              <p class="mt-3 text-white"> A trusted name in Sabarmati, Ahmedabad, specializing in comprehensive AC Solutions. </p>
            </div>
          </div>
          <!-- Single Footer Widget -->
        </div>
      </div>
      <!-- Copywrite Area -->
      <div class="copywrite-area">
        <div class="container">
          <div class="row">
            <div class="col-12">
              <div class="copywrite-content d-flex flex-wrap justify-content-between align-items-center">
                <!-- Copywrite Text -->
                <p class="copywrite-text"> 2026 All rights reserved | Designed & Developed by <a href="https://webindianetwork.com" target="_blank">Web India Network | Website Designing Company in India</a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
    <!-- ##### Footer Area Start ##### -->
    <section class="call-buton">
      <a class="cc-calto-action-ripple" href="tel:+91-9328540387">
        <i class="fa fa-phone"></i>
      </a>
    </section>
    <a href="https://api.whatsapp.com/send?phone=919328540387&text=Hello." class="float" target="_blank">
      <i class="fa fa-whatsapp my-float"></i>
    </a>
    <!-- ##### All Javascript Script ##### -->
    <!-- jQuery-2.2.4 js -->
    <script src="js/jquery/jquery-2.2.4.min.js"></script>
    <!-- Popper js -->
    <script src="js/bootstrap/popper.min.js"></script>
    <!-- Bootstrap js -->
    <script src="js/bootstrap/bootstrap.min.js"></script>
    <!-- All Plugins js -->
    <script src="js/plugins/plugins.js"></script>
    <!-- Active js -->
    <script src="js/active.js"></script>
    <script>
      // Gallery image hover
      $(".img-wrapper").hover(function() {
        $(this).find(".img-overlay").animate({
          opacity: 1
        }, 600);
      }, function() {
        $(this).find(".img-overlay").animate({
          opacity: 0
        }, 600);
      });
      // Lightbox
      var $overlay = $(' < div id = "overlay" > < /div>');
          var $image = $(" < img > ");
              var $prevButton = $(' < div id = "prevButton" > < i class = "fa fa-chevron-left" > < /i> < /div>');
              var $nextButton = $(' < div id = "nextButton" > < i class = "fa fa-chevron-right" > < /i> < /div>');
              var $exitButton = $(' < div id = "exitButton" > < i class = "fa fa-times" > < /i> < /div>');
              // Add overlay
              $overlay.append($image).prepend($prevButton).append($nextButton).append($exitButton); $("#gallery").append($overlay);
              // Hide overlay on default
              $overlay.hide();
              // When an image is clicked
              $(".img-overlay").click(function(event) {
                // Prevents default behavior
                event.preventDefault();
                // Adds href attribute to variable
                var imageLocation = $(this).prev().attr("href");
                // Add the image src to $image
                $image.attr("src", imageLocation);
                // Fade in the overlay
                $overlay.fadeIn("slow");
              });
              // When the overlay is clicked
              $overlay.click(function() {
                // Fade out the overlay
                $(this).fadeOut("slow");
              });
              // When next button is clicked
              $nextButton.click(function(event) {
                // Hide the current image
                $("#overlay img").hide();
                // Overlay image location
                var $currentImgSrc = $("#overlay img").attr("src");
                // Image with matching location of the overlay image
                var $currentImg = $('#image-gallery img[src="' + $currentImgSrc + '"]');
                // Finds the next image
                var $nextImg = $($currentImg.closest(".image").next().find("img"));
                // All of the images in the gallery
                var $images = $("#image-gallery img");
                // If there is a next image
                if ($nextImg.length > 0) {
                  // Fade in the next image
                  $("#overlay img").attr("src", $nextImg.attr("src")).fadeIn(800);
                } else {
                  // Otherwise fade in the first image
                  $("#overlay img").attr("src", $($images[0]).attr("src")).fadeIn(800);
                }
                // Prevents overlay from being hidden
                event.stopPropagation();
              });
              // When previous button is clicked
              $prevButton.click(function(event) {
                // Hide the current image
                $("#overlay img").hide();
                // Overlay image location
                var $currentImgSrc = $("#overlay img").attr("src");
                // Image with matching location of the overlay image
                var $currentImg = $('#image-gallery img[src="' + $currentImgSrc + '"]');
                // Finds the next image
                var $nextImg = $($currentImg.closest(".image").prev().find("img"));
                // Fade in the next image
                $("#overlay img").attr("src", $nextImg.attr("src")).fadeIn(800);
                // Prevents overlay from being hidden
                event.stopPropagation();
              });
              // When the exit button is clicked
              $exitButton.click(function() {
                // Fade out the overlay
                $("#overlay").fadeOut("slow");
              });
    </script>
  </body>
</html>