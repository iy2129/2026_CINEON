const paymentForm = document.getElementById("payment-form");
const couponPanel = document.querySelector(".payment-coupons");
const autoCoupon = document.querySelector('[name="auto-coupon"]');
const coupons = couponPanel.querySelectorAll("input");
const couponDetail = document.querySelector(".payment-coupon-detail");
const couponNames = [];
const couponChoice = document.getElementById("payment-coupon-choice");
const couponIndexes = [[], []];
const pointsPanel = document.getElementById("payment-points");
const pointAmount = document.getElementById("payment-point-amount");
const pointAll = document.getElementById("payment-point-all");
const card = document.getElementById("payment-card");
const simple = document.getElementById("payment-simple");
const mobile = document.getElementById("payment-mobile");
const discountAmount = document.querySelector(".payment-discount-amount");
const totalAmount = document.querySelector(".sum-total");
const bookingDraft = sessionStorage.getItem("cineon_booking");
const booking = JSON.parse(bookingDraft);
const paymentUser = getUser();
const paymentButton = paymentForm.querySelector('button[type="submit"]');
const pointRate = 0.01;

fetch("data/4_CINEON_data.json")
    .then(function (response) {
        if (!response.ok) {
            throw new Error("HTTP " + response.status);
        }
        return response.json();
    })
    .then(function (data) {
        const terms = document.querySelector(".payment-terms");
        for (const [index, term] of data.paymentTerms.entries()) {
            const item = document.createElement("div");
            item.className = "payment-term";
            const row = document.createElement("div");
            row.className = "payment-term-row";
            const label = document.createElement("span");
            label.textContent = term.title;
            const button = document.createElement("button");
            button.type = "button";
            button.className = "payment-terms-view";
            button.title = term.title + " 내용 보기";
            button.textContent = "내용보기";
            const body = document.createElement("p");
            body.id = "payment-term-body-" + (index + 1);
            body.className = "payment-term-body";
            body.textContent = term.body;
            body.hidden = true;
            button.setAttribute("aria-controls", body.id);
            button.setAttribute("aria-expanded", "false");
            button.addEventListener("click", function () {
                body.hidden = !body.hidden;
                button.textContent = body.hidden ? "내용보기" : "닫기";
                button.title = term.title + (body.hidden ? " 내용 보기" : " 내용 닫기");
                button.setAttribute("aria-expanded", String(!body.hidden));
            });
            row.append(label, button);
            item.append(row, body);
            terms.appendChild(item);
        }
    })
    .catch(function (error) {
        console.error("결제 약관 목록을 불러오지 못했습니다.", error);
    });

let baseAmount = 0;
let pointBalance = 0;
let availablePoints = 0;
let currentDiscount = 0;
let wallet = null;
let reservations = [];

if (!booking || !booking.seats || booking.seats.length === 0) {
    alert("좌석을 먼저 선택해주세요.");
    window.location.href = "4_CINEON_timetable.html";
} else if (requireLogin("4_CINEON_payment.html")) {
    fetch("data/4_CINEON_history.json")
        .then(function (response) {
            return response.json();
        })
        .then(function (history) {
            if (getUser() !== paymentUser) {
                return;
            }
            wallet = loadWallet(history);
            reservations = loadReservations(history.reservations);
            startPayment();
            paymentButton.disabled = false;
        })
        .catch(function (error) {
            console.error("결제 정보를 불러오지 못했습니다.", error);
            alert("결제 정보를 불러오지 못했습니다. Live Server로 열었는지 확인해 주세요.");
        });
}

function drawBookingInfo() {
    const poster = document.querySelector(".show-poster");
    poster.src = booking.poster;
    poster.alt = booking.title + " 포스터";
    document.querySelector(".show-title").innerHTML = ageIcon(booking.age, 20) + booking.title;
    document.querySelector(".show-place").innerText = booking.place;
    document.querySelector(".show-datetime").innerText = booking.time_text;
    document.querySelector(".sum-people").innerText = booking.people_text;

    let seatHtml = "";
    for (const seat of booking.seats) {
        seatHtml += '<span class="payment-seat">' + seat + "</span>";
    }
    document.querySelector(".sum-seats").innerHTML = seatHtml;

    baseAmount = booking.price;
    const base = document.getElementById("payment-base");
    base.setAttribute("data-amount", baseAmount);
    base.innerText = baseAmount.toLocaleString("ko-KR") + "원";
}

function drawCouponChoices(category, selectedIndex = "") {
    const label = couponNames[category];
    couponChoice.setAttribute("aria-label", label + " 선택");
    couponChoice.replaceChildren(new Option(label + " 선택", ""));
    for (const index of couponIndexes[category]) {
        const coupon = wallet.coupons[index];
        const amount = coupon.amount.toLocaleString("ko-KR");
        couponChoice.appendChild(new Option(coupon.name + " (" + amount + "원)", index));
    }
    couponChoice.value = selectedIndex;
    couponChoice.dataset.category = String(category);
}

function drawWallet() {
    wallet.coupons.forEach(function (coupon, index) {
        if (canUseCoupon(coupon)) {
            const isPass = coupon.kind === "관람권" || coupon.name === "CINE:ON 관람권";
            couponIndexes[isPass ? 1 : 0].push(index);
        }
    });

    pointBalance = 0;
    for (const point of wallet.points) {
        pointBalance += point.amount;
    }
    pointsPanel.setAttribute("data-balance", pointBalance);
    availablePoints = pointBalance;
    if (baseAmount < availablePoints) {
        availablePoints = baseAmount;
    }
    pointAmount.max = availablePoints;
    document.getElementById("payment-point-balance").innerText =
        "(사용가능: " + availablePoints.toLocaleString("ko-KR") + "원 | 보유 포인트: " +
        pointBalance.toLocaleString("ko-KR") + "원)";

    for (let i = 0; i < coupons.length; i++) {
        const label = coupons[i].nextElementSibling;
        couponNames[i] = label.innerText;
        const count = couponIndexes[i].length;
        label.innerText = couponNames[i] + "(" + count + ")";
    }
}

function startPayment() {
    drawBookingInfo();
    drawWallet();
    updatePayment();
}

function readPoints() {
    return Math.max(0, Math.min(availablePoints, Math.floor(Number(pointAmount.value)) || 0));
}

function updatePayment() {
    const discountTab = document.querySelector('[name="discount-tab"]:checked');
    const paymentMethod = document.querySelector('[name="payment-method"]:checked');
    const usePoints = discountTab.value === "point";
    let discount = 0;

    pointsPanel.hidden = !usePoints;
    pointAmount.disabled = !usePoints;
    pointAll.disabled = !usePoints || availablePoints === 0;
    couponPanel.hidden = usePoints;
    autoCoupon.disabled = usePoints;
    autoCoupon.parentElement.hidden = usePoints;
    const useAutoCoupon = !usePoints && autoCoupon.checked;
    let category = Array.from(coupons).findIndex(coupon => coupon.checked);
    let selectedIndex = "";

    if (useAutoCoupon) {
        category = -1;
        for (let i = 0; i < couponIndexes.length; i++) {
            for (const index of couponIndexes[i]) {
                if (wallet.coupons[index].amount > discount) {
                    discount = wallet.coupons[index].amount;
                    selectedIndex = String(index);
                    category = i;
                }
            }
            coupons[i].checked = false;
        }
        if (category >= 0) {
            coupons[category].checked = true;
        }
    }

    for (const coupon of coupons) {
        coupon.disabled = usePoints || useAutoCoupon;
    }

    const showChoice = !usePoints && category >= 0 && couponIndexes[category].length > 0;
    couponChoice.hidden = !showChoice;
    couponChoice.disabled = !showChoice || useAutoCoupon;
    couponDetail.hidden = usePoints || showChoice || (category < 0 && !useAutoCoupon);

    if (usePoints) {
        discount = readPoints();
    } else if (showChoice) {
        if (useAutoCoupon || couponChoice.dataset.category !== String(category)) {
            drawCouponChoices(category, selectedIndex);
        }
        discount = couponChoice.value === "" ? 0 : wallet.coupons[Number(couponChoice.value)].amount;
    } else if (!couponDetail.hidden) {
        couponDetail.innerText = "보유한 쿠폰이 없습니다.";
    }

    card.hidden = card.disabled = paymentMethod.value !== "card";
    simple.hidden = simple.disabled = paymentMethod.value !== "simple";
    mobile.hidden = mobile.disabled = paymentMethod.value !== "mobile";

    if (discount > baseAmount) {
        discount = baseAmount;
    }
    currentDiscount = discount;
    discountAmount.innerText = (discount > 0 ? "-" : "") + discount.toLocaleString("ko-KR") + "원";
    totalAmount.innerText = (baseAmount - discount).toLocaleString("ko-KR") + "원";
}

paymentForm.addEventListener("change", updatePayment);
pointAmount.addEventListener("input", updatePayment);
pointAmount.addEventListener("change", function () {
    if (pointAmount.value !== "") {
        pointAmount.value = readPoints();
    }
    updatePayment();
});
pointAll.addEventListener("click", function () {
    pointAmount.value = availablePoints;
    updatePayment();
});
document.querySelector(".payment-discount-reset").addEventListener("click", function () {
    document.querySelector('[name="discount-tab"][value="coupon"]').checked = true;
    for (let i = 0; i < coupons.length; i++) {
        coupons[i].checked = false;
    }
    autoCoupon.checked = false;
    couponChoice.value = "";
    pointAmount.value = "";
    updatePayment();
});

function findUsedCoupon() {
    const usePoints = document.querySelector('[name="discount-tab"]:checked').value === "point";
    if (usePoints || currentDiscount === 0) {
        return -1;
    }
    return !couponChoice.hidden && couponChoice.value !== "" ? Number(couponChoice.value) : -1;
}

function isSeatTaken() {
    for (const item of reservations) {
        if (item.schedule === booking.schedule && item.date === booking.date && !item.canceled) {
            for (const seat of item.seats) {
                if (hasItem(booking.seats, seat)) {
                    return true;
                }
            }
        }
    }
    return false;
}

paymentForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (paymentButton.disabled || !wallet) {
        return;
    }
    paymentButton.disabled = true;
    try {
        if (navigator.locks) {
            await navigator.locks.request("cineon-reservations", completePayment);
        } else {
            completePayment();
        }
    } catch (error) {
        console.error("결제를 저장하지 못했습니다.", error);
        alert("결제를 저장하지 못했습니다. 다시 시도해 주세요.");
    } finally {
        paymentButton.disabled = sessionStorage.getItem("cineon_booking") !== bookingDraft || getUser() !== paymentUser;
    }
});

function completePayment() {
    if (getUser() !== paymentUser || sessionStorage.getItem("cineon_booking") !== bookingDraft) {
        alert("로그인 또는 예매 정보가 변경됐습니다. 예매를 다시 시작해 주세요.");
        return;
    }
    const start = new Date(booking.date + "T" + booking.start).getTime();
    if (!(start > Date.now())) {
        alert("이미 상영이 시작된 회차입니다. 다른 회차를 선택해 주세요.");
        window.location.href = "4_CINEON_timetable.html";
        return;
    }
    reservations = JSON.parse(localStorage.getItem("cineon_reservations")) || [];
    if (isSeatTaken()) {
        alert("이미 예매된 좌석이 포함되어 있습니다. 좌석을 다시 선택해 주세요.");
        sessionStorage.setItem("cineon_booking_next", "true");
        window.location.href = "4_CINEON_booking.html";
        return;
    }

    const walletSnapshot = JSON.stringify(wallet);
    const wallets = JSON.parse(localStorage.getItem("cineon_wallets")) || {};
    if (JSON.stringify(wallets[paymentUser]) !== walletSnapshot) {
        alert("포인트 또는 쿠폰 정보가 변경됐습니다. 결제 화면을 다시 불러옵니다.");
        window.location.reload();
        return;
    }
    const updatedWallet = wallets[paymentUser];
    let method = "휴대폰 결제";
    if (!card.disabled) {
        method = card.value;
    } else if (!simple.disabled) {
        method = simple.value;
    }

    const couponIndex = findUsedCoupon();
    const usePoints = document.querySelector('[name="discount-tab"]:checked').value === "point";
    let pointUsed = 0;
    if (usePoints) {
        pointUsed = currentDiscount;
    }
    const paid = baseAmount - currentDiscount;
    const pointEarned = Math.floor(paid * pointRate);
    const today = todayText(0);

    const reservation = {
        id: "CN" + Date.now(),
        user: getUser(),
        schedule: booking.schedule,
        date: booking.date,
        start: booking.start,
        seats: booking.seats,
        people: booking.people,
        price: booking.total,
        point_used: pointUsed,
        point_earned: pointEarned,
        paid: paid,
        method: method,
        booked: today,
        canceled: false
    };
    if (couponIndex >= 0) {
        reservation.coupon = wallet.coupons[couponIndex].name;
        reservation.coupon_amount = currentDiscount;
        reservation.coupon_index = couponIndex;
        updatedWallet.coupons[couponIndex].used = today;
    }
    if (pointUsed > 0) {
        updatedWallet.points.push({ date: today, title: "예매 결제 사용", amount: -pointUsed });
    }
    if (pointEarned > 0) {
        updatedWallet.points.push({ date: today, title: "예매 적립", amount: pointEarned });
    }

    const receipt = {
        id: reservation.id,
        movie: booking.title,
        show: booking.place + " · " + booking.time_text.replace("\n", " "),
        seats: booking.people_text + " · " + booking.seats.join(", "),
        method: method,
        total: totalAmount.innerText,
        point: pointEarned
    };
    const previousReservations = localStorage.getItem("cineon_reservations");
    sessionStorage.setItem("cineon-receipt", JSON.stringify(receipt));
    try {
        reservations.push(reservation);
        localStorage.setItem("cineon_reservations", JSON.stringify(reservations));
        localStorage.setItem("cineon_wallets", JSON.stringify(wallets));
    } catch (error) {
        if (previousReservations === null) {
            localStorage.removeItem("cineon_reservations");
        } else {
            localStorage.setItem("cineon_reservations", previousReservations);
        }
        sessionStorage.removeItem("cineon-receipt");
        throw error;
    }
    sessionStorage.removeItem("cineon_booking");
    window.location.href = paymentForm.action;
}
