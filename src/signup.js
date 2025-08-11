// Toggle password visibility
function togglePassword(fieldId) {
    const passwordField = document.getElementById(fieldId);
    const eyeClosed = document.getElementById(`${fieldId}EyeClosed`);
    const eyeOpen = document.getElementById(`${fieldId}EyeOpen`);

    if (passwordField.type === "password") {
        passwordField.type = "text";
        eyeClosed.classList.add("hidden");
        eyeOpen.classList.remove("hidden");
    } else {
        passwordField.type = "password";
        eyeOpen.classList.add("hidden");
        eyeClosed.classList.remove("hidden");
    }
}

function validateForm(event) {
    event.preventDefault(); // Menghentikan submit default
    
    const email = document.querySelector('input[type="email"]').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    // Validasi email
    if (!email || !email.includes('@') || !email.includes('.')) {
        alert('Please enter a valid email address');
        return false;
    }

    //
    if (password.length < 8) {
        alert('Password must be at least 8 characters long');
        return false;
    }

    //  konfirmasi password
    if (password !== confirmPassword) {
        alert('Passwords do not match');
        return false;
    }

    
    window.location.href = 'home.html';
    return true;
}