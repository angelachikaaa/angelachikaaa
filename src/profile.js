   // User data - in real application, this would come from database/API
        const userData = {
            name: "chikajeyii",
            email: "chikajy@gmail.com",
            phone: "+62 812 3456 7890",
            password: "cewejay"
        };

        // Load user data when page loads
        window.addEventListener('DOMContentLoaded', function() {
            loadUserData();
        });

        function loadUserData() {
            document.getElementById('name').value = userData.name;
            document.getElementById('email').value = userData.email;
            document.getElementById('phone').value = userData.phone;
            document.getElementById('password').value = userData.password;
        }

        function toggleMobileMenu() {
            const sidebar = document.getElementById('mobileSidebar');
            sidebar.classList.toggle('hidden');
        }
        
        // Menu switching functionality
        function setActiveMenu(element, section) {
            // Remove active class from all menu items
            document.querySelectorAll('nav a').forEach(item => {
                item.classList.remove('text-gray-800', 'font-medium', 'md:border-r-4', 'md:border-r-blue-500');
                item.classList.add('text-gray-600');
            });
            
            // Add active class to clicked item
            element.classList.add('text-gray-800', 'font-medium', 'md:border-r-4', 'md:border-r-blue-500');
            element.classList.remove('text-gray-600');
            
            // Hide all content sections
            document.querySelectorAll('.content-section').forEach(section => {
                section.classList.add('hidden');
            });
            
            // Show the selected content section
            document.getElementById(`${section}-content`).classList.remove('hidden');
            
            // Close mobile menu after selection
            if (window.innerWidth < 768) {
                document.getElementById('mobileSidebar').classList.add('hidden');
            }
        }
        
        // Password toggle functionality
        function togglePassword() {
            const passwordInput = document.getElementById('password');
            const eyeIcon = document.getElementById('eye-icon');
            
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                eyeIcon.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"></path>';
            } else {
                passwordInput.type = 'password';
                eyeIcon.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>';
            }
        }
        
        // Form handling functions
        function saveProfile(event) {
            event.preventDefault();
            
            // Get updated values
            const updatedData = {
                name: document.getElementById('name').value,
                email: document.getElementById('email').value,
                phone: document.getElementById('phone').value,
                password: document.getElementById('password').value
            };
            
            // Update userData object (in real app, this would be sent to server)
            Object.assign(userData, updatedData);
            
            alert('Profile saved successfully!');
            console.log('Updated user data:', userData);
        }

        function resetForm() {
            // Reset form to original values
            loadUserData();
            alert('Form reset to original values');
        }

        function logout() {
            if (confirm('Are you sure you want to log out?')) {
                alert('Logging out...');
                // In real app, clear session and redirect to login
            }
        }

        const goBack = () => {
            const previousUrl = document.referrer;
            if (previousUrl.includes('checkout.html')) {
                window.location.href = 'home.html';
            } else {
                window.history.back();
            }
        };