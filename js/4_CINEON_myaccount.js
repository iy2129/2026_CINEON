const inquiry_form = document.getElementById("inquiry-form");
const inquiry_list = document.getElementById("inquiry-list");
const profile_form = document.getElementById("profile-form");
const leave_form = document.getElementById("leave-form");

let account_data = null;
let inquiries = JSON.parse(localStorage.getItem("cineon_inquiries")) || [];

fetch("data/4_CINEON_data.json")
    .then((response) => response.json())
    .then((data) => {
        account_data = data;
        return fetch("data/4_CINEON_history.json");
    })
    .then((response) => response.json())
    .then((history) => {
        loadReservations(history.reservations);
        drawAccount();
    })
    .catch((error) => {
        console.log(error);
    });

function getMyInquiries() {
    const list = [];
    for (let i = inquiries.length - 1; i >= 0; i--) {
        if (inquiries[i].user === getUser()) {
            list.push(inquiries[i]);
        }
    }
    return list;
}

function drawInquiries() {
    const list = getMyInquiries();
    document.getElementById("inquiry-total").innerText = list.length;

    if (list.length === 0) {
        inquiry_list.innerHTML = `<li class="my-empty">등록한 문의가 없습니다.</li>`;
        return;
    }

    let html = "";
    for (const item of list) {
        html += `
            <li class="inquiry">
                <p class="q-head">
                    <span class="q-state">답변 대기</span>
                    <span class="q-title">${item.title}</span>
                    <span class="q-meta">${item.type} · ${dotDate(item.date)}</span>
                </p>
                <p class="q-text">${item.text}</p>
            </li>`;
    }
    inquiry_list.innerHTML = html;
}

inquiry_form.addEventListener("submit", (event) => {
    event.preventDefault();
    inquiries.push({
        user: getUser(),
        type: document.getElementById("inquiry-type").value,
        title: document.getElementById("inquiry-title").value,
        text: document.getElementById("inquiry-text").value,
        date: todayText(0)
    });
    localStorage.setItem("cineon_inquiries", JSON.stringify(inquiries));
    inquiry_form.reset();
    drawInquiries();
});

function drawProfile() {
    document.getElementById("profile-id").value = getUser();
    document.getElementById("profile-name").value = readAccount(getUser()).name;
}

function saveProfile(name, hash) {
    localStorage.setItem("cineon-account-" + getUser(), JSON.stringify({ name: name, passwordHash: hash }));
    updateAccountMenu();
    document.querySelector(".mypage-nickname").innerText = name + "님";
    profile_form.reset();
    drawProfile();
    document.getElementById("profile-msg").innerText = "회원정보가 저장되었습니다.";
}

profile_form.addEventListener("submit", (event) => {
    event.preventDefault();
    let name = document.getElementById("profile-name").value;
    if (!name) {
        name = readAccount(getUser()).name;
    }
    const new_password = document.getElementById("profile-new").value;

    if (new_password !== document.getElementById("profile-confirm").value) {
        document.getElementById("profile-msg").innerText = "새 비밀번호 확인이 일치하지 않습니다.";
        return;
    }
    checkPassword(document.getElementById("profile-current").value).then((ok) => {
        if (!ok) {
            document.getElementById("profile-msg").innerText = "현재 비밀번호가 맞지 않습니다.";
        } else if (new_password) {
            hashDemoPassword(getUser(), new_password).then((hash) => saveProfile(name, hash));
        } else {
            saveProfile(name, readAccount(getUser()).passwordHash);
        }
    });
});

function countMyReviews() {
    let count = 0;
    for (const movie of account_data.movies) {
        if (readPersonalReview(getUser(), movie.id)) {
            count++;
        }
    }
    return count;
}

function countUpcoming(reservations) {
    let count = 0;
    for (const item of reservations) {
        const schedule = findById(account_data.schedules, item.schedule);
        let start = item.start;
        if (!start && schedule) {
            start = schedule.start;
        }
        if (item.user === getUser() && !item.canceled && start) {
            if (new Date(item.date + "T" + start).getTime() > new Date().getTime()) {
                count++;
            }
        }
    }
    return count;
}

function drawLeave() {
    const user = getUser();
    const wallets = JSON.parse(localStorage.getItem("cineon_wallets")) || {};
    let booked = 0;
    const reservations = JSON.parse(localStorage.getItem("cineon_reservations")) || [];
    for (const item of reservations) {
        if (item.user === user) {
            booked++;
        }
    }
    let point = 0;
    let coupon = 0;
    if (wallets[user]) {
        for (const item of wallets[user].points) {
            point += item.amount;
        }
        for (const item of wallets[user].coupons) {
            if (canUseCoupon(item)) {
                coupon++;
            }
        }
    }
    document.getElementById("leave-list").innerHTML = `
        <li>예매·관람 내역 ${booked}건</li>
        <li>포인트 ${point.toLocaleString()}P, 사용 가능한 쿠폰 ${coupon}장</li>
        <li>작성한 관람평 ${countMyReviews()}개, 1:1 문의 ${getMyInquiries().length}건</li>`;

    const upcoming = countUpcoming(reservations);
    const button = leave_form.querySelector("button");
    if (upcoming > 0) {
        document.getElementById("leave-msg").innerHTML = `관람 예정인 예매 ${upcoming}건이 있어 탈퇴할 수 없습니다. <a href="#bookings">예매 내역</a>에서 먼저 취소해 주세요.`;
        button.disabled = true;
    } else {
        document.getElementById("leave-msg").innerText = "";
        button.disabled = false;
    }

}

function checkPassword(password) {
    const account = readAccount(getUser());
    return hashDemoPassword(getUser(), password).then((hash) => hash === account.passwordHash);
}

leave_form.addEventListener("submit", (event) => {
    event.preventDefault();
    const msg = document.getElementById("leave-msg");
    checkPassword(document.getElementById("leave-password").value).then((ok) => {
        if (!ok) {
            msg.innerText = "현재 비밀번호가 맞지 않습니다.";
            return;
        }
        if (!confirm("정말 탈퇴할까요? 삭제된 정보는 되돌릴 수 없습니다.")) {
            return;
        }
        leave_form.reset();
        msg.innerText = "탈퇴 확인이 모두 끝났습니다. (시연용 사이트라 실제 정보는 삭제하지 않습니다)";
    });
});

function drawAccount() {
    if (!getUser() || !account_data) {
        return;
    }
    drawInquiries();
    drawProfile();
    drawLeave();
}

window.addEventListener("hashchange", drawAccount);
