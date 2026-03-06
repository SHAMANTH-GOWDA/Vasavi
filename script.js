// script.js
document.addEventListener("DOMContentLoaded", () => {
    
    // ---------------------------------------------------------
    // 1. INTRO ANIMATION ORCHESTRATION
    // ---------------------------------------------------------
    const introOverlay = document.getElementById("intro-overlay");
    
    // The CSS animation takes roughly 2-2.5 seconds to complete.
    setTimeout(() => {
        // Fade out overlay
        introOverlay.style.opacity = '0';
        
        // Remove from DOM after fade completes, run initialization
        setTimeout(() => {
            introOverlay.style.display = 'none';
            document.body.classList.remove("loading");
            
            // Initialize libraries once intro is done
            initLibraries();
        }, 800);
        
    }, 2800); // Wait 2.8s for pencil + text animations

    // ---------------------------------------------------------
    // 2. LIBRARY INITIALIZATION
    // ---------------------------------------------------------
    function initLibraries() {
        
        // --- AOS ---
        if (typeof AOS !== 'undefined') {
            AOS.init({
                duration: 800,
                once: true,
                offset: 100,
                easing: 'ease-out-cubic'
            });
        }

        // --- Swiper.js (Reviews) ---
        if (typeof Swiper !== 'undefined') {
            window.reviewsSwiper = new Swiper('.reviewsDashboardSwiper', {
                slidesPerView: 1,
                spaceBetween: 30,
                loop: false, // Changed to false to handle dynamic updates better
                autoplay: {
                    delay: 4000,
                    disableOnInteraction: false,
                },
                breakpoints: {
                    768: { slidesPerView: 2 },
                    1024: { slidesPerView: 3 }
                }
            });
        }

        // --- Particles.js ---
        if (typeof particlesJS !== 'undefined') {
            particlesJS("particles-js", {
                "particles": {
                    "number": { "value": 40, "density": { "enable": true, "value_area": 800 } },
                    "color": { "value": "#ffffff" },
                    "shape": { "type": "circle" },
                    "opacity": { "value": 0.3, "random": true },
                    "size": { "value": 3, "random": true },
                    "line_linked": { "enable": true, "distance": 150, "color": "#ffffff", "opacity": 0.2, "width": 1 },
                    "move": { "enable": true, "speed": 1, "direction": "none", "random": true, "straight": false, "out_mode": "out", "bounce": false }
                },
                "interactivity": {
                    "detect_on": "canvas",
                    "events": { "onhover": { "enable": true, "mode": "grab" }, "resize": true },
                    "modes": { "grab": { "distance": 140, "line_linked": { "opacity": 0.5 } } }
                },
                "retina_detect": true
            });
        }

        // --- GSAP Hero Animations ---
        if (typeof gsap !== 'undefined') {
            const tl = gsap.timeline();
            tl.fromTo(".gsap-hero-title", 
                { y: 50, opacity: 0 }, 
                { y: 0, opacity: 1, duration: 1, ease: "power3.out" }
            )
            .fromTo(".gsap-hero-sub", 
                { y: 30, opacity: 0 }, 
                { y: 0, opacity: 1, duration: 0.8, ease: "power2.out" }, "-=0.5"
            )
            .fromTo(".gsap-hero-cta", 
                { y: 20, opacity: 0 }, 
                { y: 0, opacity: 1, duration: 0.6, ease: "power2.out" }, "-=0.2"
            );
        }
    }


    // ---------------------------------------------------------
    // 3. UI INTERACTIONS 
    // ---------------------------------------------------------
    
    // Navbar Scroll Data
    const navbar = document.getElementById("navbar");
    window.addEventListener("scroll", () => {
        if (window.scrollY > 50) {
            navbar.classList.add("scrolled");
        } else {
            navbar.classList.remove("scrolled");
        }
    });

    // Mobile Menu
    const mobileMenuBtn = document.querySelector(".mobile-menu-btn");
    const navLinks = document.querySelector(".nav-links");
    
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener("click", () => {
            navLinks.classList.toggle("active");
            const icon = mobileMenuBtn.querySelector("i");
            if (navLinks.classList.contains("active")) {
                icon.classList.remove("fa-bars");
                icon.classList.add("fa-times");
            } else {
                icon.classList.remove("fa-times");
                icon.classList.add("fa-bars");
            }
        });
    }

    // Close mobile menu on link click
    const links = document.querySelectorAll(".nav-links a");
    links.forEach(link => {
        link.addEventListener("click", () => {
            if (navLinks.classList.contains("active")) {
                navLinks.classList.remove("active");
                const icon = mobileMenuBtn.querySelector("i");
                icon.classList.remove("fa-times");
                icon.classList.add("fa-bars");
            }
        });
    });

    // Form Submission (Prevent default for UI demo)
    const inquiryForm = document.getElementById("inquiryForm");
    if (inquiryForm) {
        inquiryForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const btn = inquiryForm.querySelector('button');
            const originalText = btn.innerHTML;
            
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
            btn.disabled = true;

            setTimeout(() => {
                btn.innerHTML = '<i class="fas fa-check"></i> Inquiry Sent!';
                btn.classList.replace('btn-primary', 'btn-outline');
                inquiryForm.reset();
                
                setTimeout(() => {
                    btn.innerHTML = originalText;
                    btn.classList.replace('btn-outline', 'btn-primary');
                    btn.disabled = false;
                }, 3000);
            }, 1500);
        });
    }
    // ---------------------------------------------------------
    // 4. REVIEW SYSTEM
    // ---------------------------------------------------------
    const defaultReviews = [
        {
            name: "Rahul Sharma",
            rating: 5,
            message: "Excellent educational standards and very supportive staff. My child has grown tremendously since joining Vasavi Vidya Peeta.",
            date: "May 2024"
        },
        {
            name: "Priya Lakshmi",
            rating: 5,
            message: "The focus on both academics and co-curricular activities like NCC is impressive. Truly a holistic environment.",
            date: "June 2024"
        },
        {
            name: "Manjunath K.",
            rating: 4,
            message: "Great school with modern facilities. The smart classrooms help students understand complex concepts easily.",
            date: "August 2024"
        }
    ];

    class ReviewManager {
        constructor() {
            this.reviews = JSON.parse(localStorage.getItem('vvp_reviews')) || defaultReviews;
            this.dashboardContainer = document.getElementById('dashboard-reviews-container');
            this.modalContainer = document.getElementById('all-reviews-container');
            this.modal = document.getElementById('all-reviews-modal');
            this.seeMoreBtn = document.getElementById('seeMoreReviewsBtn');
            this.closeModalBtn = document.querySelector('.close-review-modal');
            this.reviewForm = document.getElementById('reviewForm');

            this.init();
        }

        init() {
            this.render();
            this.setupListeners();
        }

        setupListeners() {
            if (this.reviewForm) {
                this.reviewForm.addEventListener('submit', (e) => this.handleSubmit(e));
            }

            if (this.seeMoreBtn) {
                this.seeMoreBtn.addEventListener('click', () => {
                    this.modal.style.display = 'block';
                    document.body.style.overflow = 'hidden';
                });
            }

            if (this.closeModalBtn) {
                this.closeModalBtn.addEventListener('click', () => {
                    this.modal.style.display = 'none';
                    document.body.style.overflow = 'auto';
                });
            }

            window.addEventListener('click', (e) => {
                if (e.target === this.modal) {
                    this.modal.style.display = 'none';
                    document.body.style.overflow = 'auto';
                }
            });
        }

        handleSubmit(e) {
            e.preventDefault();
            const name = document.getElementById('reviewerName').value;
            const rating = parseInt(document.getElementById('reviewRating').value);
            const message = document.getElementById('reviewMessage').value;

            const newReview = {
                name,
                rating,
                message,
                date: new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
            };

            this.reviews.unshift(newReview);
            localStorage.setItem('vvp_reviews', JSON.stringify(this.reviews));
            
            this.render();
            this.reviewForm.reset();

            // Show success message
            const btn = this.reviewForm.querySelector('button');
            const originalText = btn.innerHTML;
            btn.innerHTML = 'Review Submitted!';
            btn.disabled = true;
            setTimeout(() => {
                btn.innerHTML = originalText;
                btn.disabled = false;
            }, 3000);
        }

        createReviewHTML(review) {
            const stars = '⭐'.repeat(review.rating);
            const initials = review.name.split(' ').map(n => n[0]).join('').toUpperCase();
            return `
                <div class="swiper-slide">
                    <div class="review-card">
                        <div class="review-rating">${stars}</div>
                        <p class="review-text">"${review.message}"</p>
                        <div class="reviewer">
                            <div class="avatar bg-gold-light text-gold">${initials}</div>
                            <div>
                                <h4>${review.name}</h4>
                                <span>${review.date}</span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }

        createModalReviewHTML(review) {
            const stars = '⭐'.repeat(review.rating);
            const initials = review.name.split(' ').map(n => n[0]).join('').toUpperCase();
            return `
                <div class="review-card">
                    <div class="review-rating">${stars}</div>
                    <p class="review-text">"${review.message}"</p>
                    <div class="reviewer">
                        <div class="avatar bg-gold-light text-gold">${initials}</div>
                        <div>
                            <h4>${review.name}</h4>
                            <span>${review.date}</span>
                        </div>
                    </div>
                </div>
            `;
        }

        render() {
            if (!this.dashboardContainer) return;

            // Render Dashboard (limit to 10 for the slider)
            const dashboardHTML = this.reviews.slice(0, 10).map(r => this.createReviewHTML(r)).join('');
            this.dashboardContainer.innerHTML = dashboardHTML;

            // Render Modal
            if (this.modalContainer) {
                const modalHTML = this.reviews.map(r => this.createModalReviewHTML(r)).join('');
                this.modalContainer.innerHTML = modalHTML;
            }

            // Update Swiper if exists
            if (window.reviewsSwiper) {
                window.reviewsSwiper.update();
                // If it's the first review being added, go to the first slide
                if (this.reviews.length > defaultReviews.length) {
                    window.reviewsSwiper.slideTo(0);
                }
            }
        }
    }

    // Initialize the review manager
    new ReviewManager();
});
