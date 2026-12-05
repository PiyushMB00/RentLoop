document.addEventListener('DOMContentLoaded', () => {
    const SESSION_KEY = 'rentloop_auth_session_v1';
    const generatedOtps = { signup: null, login: null };
    const timers = { signup: null, login: null };

    const banner = document.getElementById('demo-otp-banner');
    const bannerText = document.getElementById('demo-otp-text');

    // Tab Switcher
    document.querySelectorAll('.auth-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            const target = tab.dataset.tab;
            document.querySelectorAll('.auth-tab').forEach(t => t.classList.toggle('active', t === tab));
            document.querySelectorAll('.auth-pane').forEach(p => {
                p.style.display = p.id === `pane-${target}` ? 'block' : 'none';
            });
            banner.style.display = 'none';
        });
    });

    // Role Preference Pills
    document.querySelectorAll('#role-pills .role-pill').forEach(pill => {
        pill.addEventListener('click', () => {
            document.querySelectorAll('#role-pills .role-pill').forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
        });
    });

    // Generate 6-digit OTP
    function sendOtp(group) {
        const code = String(Math.floor(100000 + Math.random() * 900000));
        generatedOtps[group] = code;
        bannerText.innerHTML = `Demo OTP sent: <strong>${code}</strong>`;
        banner.style.display = 'flex';

        const row = document.querySelector(`.otp-box-row[data-group="${group}"]`);
        const boxes = row.querySelectorAll('.otp-digit');
        row.classList.remove('shake');
        boxes.forEach(b => { b.value = ''; });
        if (boxes[0]) boxes[0].focus();

        clearInterval(timers[group]);
        let sec = 30;
        const timerEl = document.getElementById(`${group}-timer`);
        const resendBtn = document.getElementById(`${group}-resend`);
        resendBtn.style.display = 'none';
        timerEl.style.display = 'inline';
        timerEl.textContent = 'Resend OTP in 00:30';

        timers[group] = setInterval(() => {
            sec -= 1;
            if (sec <= 0) {
                clearInterval(timers[group]);
                timerEl.style.display = 'none';
                resendBtn.style.display = 'inline';
            } else {
                timerEl.textContent = `Resend OTP in 00:${String(sec).padStart(2, '0')}`;
            }
        }, 1000);
    }

    // Auto-advance & Paste on 6-Digit Inputs
    document.querySelectorAll('.otp-box-row').forEach(row => {
        const boxes = Array.from(row.querySelectorAll('.otp-digit'));
        boxes.forEach((box, idx) => {
            box.addEventListener('input', (e) => {
                e.target.value = e.target.value.replace(/\D/g, '').slice(-1);
                if (e.target.value && idx < boxes.length - 1) boxes[idx + 1].focus();
            });
            box.addEventListener('keydown', (e) => {
                if (e.key === 'Backspace' && !box.value && idx > 0) boxes[idx - 1].focus();
            });
            box.addEventListener('paste', (e) => {
                e.preventDefault();
                const digits = (e.clipboardData || window.clipboardData).getData('text').replace(/\D/g, '').slice(0, 6);
                digits.split('').forEach((d, i) => { if (boxes[i]) boxes[i].value = d; });
                if (boxes[Math.min(digits.length, 5)]) boxes[Math.min(digits.length, 5)].focus();
            });
        });
    });

    function readOtp(group) {
        return Array.from(document.querySelectorAll(`.otp-box-row[data-group="${group}"] .otp-digit`))
            .map(b => b.value.trim()).join('');
    }

    function completeAuth(userObj) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(userObj));
        window.location.href = typeof HOME_URL !== 'undefined' ? HOME_URL : '/';
    }

    // Sign-Up Submit
    document.getElementById('signup-step1').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('signup-name').value.trim();
        const phone = document.getElementById('signup-phone').value.trim();
        const err = document.getElementById('signup-error');

        if (!name) { err.textContent = 'Enter your full name.'; return; }
        if (!/^[6-9]\d{9}$/.test(phone)) { err.textContent = 'Enter a valid 10-digit mobile number.'; return; }

        err.textContent = '';
        document.getElementById('signup-phone-display').textContent = phone;
        document.getElementById('signup-step1').style.display = 'none';
        document.getElementById('signup-step2').style.display = 'block';
        sendOtp('signup');
    });

    document.getElementById('btn-edit-signup').addEventListener('click', () => {
        document.getElementById('signup-step2').style.display = 'none';
        document.getElementById('signup-step1').style.display = 'block';
        banner.style.display = 'none';
    });

    document.getElementById('signup-resend').addEventListener('click', () => sendOtp('signup'));

    document.getElementById('btn-verify-signup').addEventListener('click', () => {
        const entered = readOtp('signup');
        const err = document.getElementById('signup-otp-error');
        const row = document.querySelector('.otp-box-row[data-group="signup"]');

        if (entered.length !== 6 || entered !== generatedOtps.signup) {
            err.textContent = 'Incorrect OTP. Check the demo SMS code above.';
            row.classList.remove('shake');
            void row.offsetWidth;
            row.classList.add('shake');
            return;
        }

        completeAuth({
            name: document.getElementById('signup-name').value.trim(),
            phone: document.getElementById('signup-phone').value.trim(),
            locality: document.getElementById('signup-locality').value,
            preference: document.querySelector('#role-pills .role-pill.active')?.dataset.role || 'Rent',
            role: 'user'
        });
    });

    // Login Submit
    document.getElementById('login-step1').addEventListener('submit', (e) => {
        e.preventDefault();
        const idVal = document.getElementById('login-identifier').value.trim();
        const err = document.getElementById('login-error');
        const valid = /^[6-9]\d{9}$/.test(idVal) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(idVal);

        if (!valid) { err.textContent = 'Enter a valid 10-digit mobile number or email.'; return; }

        err.textContent = '';
        document.getElementById('login-id-display').textContent = idVal;
        document.getElementById('login-step1').style.display = 'none';
        document.getElementById('login-step2').style.display = 'block';
        sendOtp('login');
    });

    document.getElementById('btn-edit-login').addEventListener('click', () => {
        document.getElementById('login-step2').style.display = 'none';
        document.getElementById('login-step1').style.display = 'block';
        banner.style.display = 'none';
    });

    document.getElementById('login-resend').addEventListener('click', () => sendOtp('login'));

    document.getElementById('btn-verify-login').addEventListener('click', () => {
        const entered = readOtp('login');
        const err = document.getElementById('login-otp-error');
        const row = document.querySelector('.otp-box-row[data-group="login"]');

        if (entered.length !== 6 || entered !== generatedOtps.login) {
            err.textContent = 'Incorrect OTP. Check the demo SMS code above.';
            row.classList.remove('shake');
            void row.offsetWidth;
            row.classList.add('shake');
            return;
        }

        const raw = document.getElementById('login-identifier').value.trim();
        const displayName = raw.includes('@') ? raw.split('@')[0] : `Member (${raw.slice(-4)})`;
        completeAuth({ name: displayName, identifier: raw, locality: 'Pune', role: 'user' });
    });

    // Guest Login
    document.getElementById('btn-guest-continue').addEventListener('click', () => {
        completeAuth({ name: 'Guest', locality: 'Pune', role: 'guest' });
    });
});