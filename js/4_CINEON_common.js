const week_names = ["일", "월", "화", "수", "목", "금", "토"];
const cancel_minutes = 20;

function loadSharedLayout() {
    const navigation = document.querySelector("[data-shared-nav]");
    const footer = document.querySelector("[data-shared-footer]");
    if (!navigation || !footer) {
        return;
    }
    fetch("templates/4_CINEON_layout.html")
        .then(function (response) {
            if (!response.ok) {
                throw new Error("HTTP " + response.status);
            }
            return response.text();
        })
        .then(function (html) {
            const layout = new DOMParser().parseFromString(html, "text/html");
            navigation.replaceChildren(...layout.querySelector(".main-nav").childNodes);
            footer.replaceChildren(...layout.querySelector(".site-footer").childNodes);
        })
        .catch(function (error) {
            console.error("공통 메뉴와 푸터를 불러오지 못했습니다.", error);
        });
}

loadSharedLayout();

function setupTooltips() {
    const controls = 'a[href], button, input:not([type="hidden"]), select, textarea, label, summary, [role="button"], img[alt]';
    const generatedTitles = new WeakMap();
    const clean = value => (value || "").replace(/\s+/g, " ").trim();
    const namedBy = element => (element.getAttribute("aria-labelledby") || "").split(/\s+/)
        .map(id => document.getElementById(id)?.textContent || "").join(" ");

    function addTooltip(element) {
        const oldTitle = element.getAttribute("title");
        if (oldTitle && oldTitle !== generatedTitles.get(element)) {
            return;
        }
        let label = element.getAttribute("aria-label") || namedBy(element);
        if (element.matches("img")) {
            if (!element.closest("a, button, label")) {
                label = element.alt;
            }
        } else if (element.matches("label")) {
            label = element.control?.getAttribute("aria-label") || element.textContent;
        } else if (element.matches("input, select, textarea")) {
            label = clean(label) || Array.from(element.labels || [], item => item.textContent).join(" ");
            label = clean(label) || (element.matches("select") && element.options[0]?.value === ""
                ? element.options[0].textContent : "");
        } else {
            label = clean(label) || element.textContent;
            label = clean(label) || element.querySelector("img[alt]")?.alt;
        }
        const title = clean(label);
        if (title) {
            element.setAttribute("title", title);
            generatedTitles.set(element, title);
        }
    }

    function scan(element) {
        if (element.nodeType !== Node.ELEMENT_NODE) {
            return;
        }
        if (element.matches(controls)) {
            addTooltip(element);
        }
        element.querySelectorAll(controls).forEach(addTooltip);
    }

    scan(document.body);
    const observer = new MutationObserver(function (records) {
        for (const record of records) {
            const target = record.target.nodeType === Node.ELEMENT_NODE ? record.target : record.target.parentElement;
            const control = target?.closest(controls);
            if (control) {
                addTooltip(control);
            }
            if (target?.matches("input")) {
                for (const label of target.labels || []) {
                    addTooltip(label);
                }
            }
            record.addedNodes.forEach(scan);
        }
    });
    observer.observe(document.body, {
        subtree: true,
        childList: true,
        characterData: true,
        attributes: true,
        attributeFilter: ["aria-label", "aria-labelledby", "alt"]
    });
}

setupTooltips();

function isBookingHistoryNavigation() {
    return performance.getEntriesByType("navigation")[0]?.type === "back_forward";
}

function takeBookingReturn(step) {
    const returning = sessionStorage.getItem("cineon_booking_return") === step;
    if (returning) {
        sessionStorage.removeItem("cineon_booking_return");
    }
    return returning;
}

for (const link of document.querySelectorAll("[data-booking-return]")) {
    link.addEventListener("click", function () {
        sessionStorage.setItem("cineon_booking_return", link.dataset.bookingReturn);
    });
}

function twoDigits(num) {
    if (num < 10) {
        return "0" + num;
    }
    return "" + num;
}

function toMinutes(time) {
    const parts = time.split(":");
    return parseInt(parts[0]) * 60 + parseInt(parts[1]);
}

function toTime(minutes) {
    const hour = Math.floor(minutes / 60) % 24;
    return twoDigits(hour) + ":" + twoDigits(minutes % 60);
}

function findById(list, id) {
    for (const item of list) {
        if (item.id === id) {
            return item;
        }
    }
    return null;
}

function hasItem(list, value) {
    for (const item of list) {
        if (item === value) {
            return true;
        }
    }
    return false;
}

function ageFile(age) {
    return "images/4_icon_" + age + ".svg";
}

function ageText(age) {
    if (age === "all") {
        return "전체 이용가";
    } else if (age === "12") {
        return "12세 이용가";
    } else if (age === "15") {
        return "15세 이용가";
    }
    return "청소년 이용불가";
}

function ageIcon(age, size) {
    return `<img class="age" src="${ageFile(age)}" alt="${ageText(age)}" width="${size}" height="${size}">`;
}

const people_labels = { adult: "일반", teen: "청소년", elder: "경로", senior: "우대" };

function getUser() {
    return localStorage.getItem("cineon-current-user");
}

function movieReviewHref(movieId) {
    if (movieId === "chiikawa" || movieId === "tazza") {
        return "4_CINEON_movie.html?movie=" + encodeURIComponent(movieId) + "#movie-panel-reviews";
    }
    return "#";
}

function requireLogin(back_page) {
    if (getUser()) {
        return true;
    }
    alert("로그인이 필요한 서비스입니다.");
    sessionStorage.setItem("cineon_after_login", back_page);
    location.href = "4_CINEON_login.html";
    return false;
}

function likeText(likes) {
    if (likes >= 1000) {
        return Math.round(likes / 100) / 10 + "k";
    }
    return String(likes);
}

function daysAgo(date) {
    const today = new Date(todayText(0) + "T00:00");
    const day = new Date(date + "T00:00");
    return Math.round((today.getTime() - day.getTime()) / 86400000);
}

function todayText(plus) {
    const day = new Date();
    day.setDate(day.getDate() + plus);
    return day.getFullYear() + "-" + twoDigits(day.getMonth() + 1) + "-" + twoDigits(day.getDate());
}

function loadReservations(samples) {
    const savedList = localStorage.getItem("cineon_reservations");
    const list = JSON.parse(savedList) || [];
    for (const item of samples) {
        if (isDemoAccountWithdrawn(item.user)) {
            continue;
        }
        const saved = findById(list, item.id);
        if (!saved) {
            if (item.after) {
                item.date = todayText(item.after);
            }
            list.push(item);
        } else {
            if (!saved.user) {
                saved.user = item.user;
            }
            if (saved.user === item.user) {
                if (item.date) {
                    saved.date = item.date;
                }
                if (item.booked) {
                    saved.booked = item.booked;
                }
            }
        }
    }
    const updated = JSON.stringify(list);
    if (updated !== savedList) {
        localStorage.setItem("cineon_reservations", updated);
    }
    return list;
}

function loadWallet(history) {
    const user = getUser();
    const wallets = JSON.parse(localStorage.getItem("cineon_wallets")) || {};
    if (!wallets[user]) {
        if (Object.hasOwn(history.wallets, user) && !isDemoAccountWithdrawn(user)) {
            wallets[user] = history.wallets[user];
        } else {
            const coupons = [];
            for (const coupon of history.welcome) {
                coupons.push({ name: coupon.name, amount: coupon.amount, kind: coupon.kind, expire: todayText(coupon.days), used: "" });
            }
            const points = [{ date: todayText(0), title: "회원가입 축하 포인트", amount: 1000 }];
            wallets[user] = { points: points, coupons: coupons };
        }
        localStorage.setItem("cineon_wallets", JSON.stringify(wallets));
    }
    return wallets[user];
}

function saveWallet(wallet) {
    const wallets = JSON.parse(localStorage.getItem("cineon_wallets")) || {};
    wallets[getUser()] = wallet;
    localStorage.setItem("cineon_wallets", JSON.stringify(wallets));
}

function canUseCoupon(coupon) {
    return !coupon.used && coupon.expire >= todayText(0);
}

function makeWatched(data, item) {
    const schedule = findById(data.schedules, item.schedule);
    if (item.canceled || !schedule || item.user !== getUser()) {
        return null;
    }
    const movie = findById(data.movies, schedule.movie);
    const theater = findById(data.theaters, schedule.theater);
    const start = item.start || schedule.start;
    const end = new Date(item.date + "T" + start).getTime() + movie.runtime * 60000;
    if (!(end <= Date.now())) {
        return null;
    }
    const guests = {};
    for (const key in people_labels) {
        if (item.people[key] > 0) {
            guests[people_labels[key]] = item.people[key];
        }
    }
    return {
        id: movie.id,
        title: movie.title,
        date: item.date,
        reservationId: item.id,
        ticket: {
            start: start,
            auditorium: theater.name + " " + schedule.screen,
            seats: item.seats,
            guests: guests,
            format: "2D"
        },
        genres: movie.genres,
        release: movie.release,
        tags: movie.tags,
        minutes: movie.runtime,
        poster: movie.poster,
        backdrop: movie.backdrop,
        synopsis: movie.synopsis,
        detail: movie.detail
    };
}

function getWatched(data, reservations) {
    const list = [];
    for (const item of reservations) {
        const record = makeWatched(data, item);
        if (record) {
            list.push(record);
        }
    }
    return list;
}

function loadWatched() {
    let data;
    return fetch("data/4_CINEON_data.json")
        .then((response) => response.json())
        .then((result) => {
            data = result;
            return fetch("data/4_CINEON_history.json");
        })
        .then((response) => response.json())
        .then((history) => getWatched(data, loadReservations(history.reservations)));
}

const sampleReviewDate = "2026-11-24T12:00:00+09:00";

function makeReviewCard(movie, isPersonal = false) {
    const review = movie.review;
    const card = document.createElement("article");
    card.className = "movie-card review-card";
    card.innerHTML = '<header class="review-author"><img class="review-avatar" alt="" width="36" height="36">' +
        '<div class="review-byline"><div class="review-name"><strong></strong><span class="review-meta"><span class="review-time"></span>' +
        '<span class="review-rating"><img src="images/4_icon_star.svg" alt="" width="16" height="16"><strong></strong></span>' +
        '</span></div><h3 class="review-film-title"></h3></div>' +
        '<img class="review-poster" alt="" width="46" height="64"></header>' +
        '<p class="review-text"></p>' +
        '<footer class="review-stats">' +
        '<span><img src="images/4_icon_thumb_up.svg" alt="좋아요" width="18" height="18"><span class="review-like-count"></span></span></footer>';

    const avatar = card.querySelector(".review-avatar");
    if (isPersonal) {
        avatar.remove();
        card.querySelector(".review-name > strong").remove();
        card.querySelector(".review-byline").prepend(card.querySelector(".review-film-title"));
    } else if (review.avatar) {
        avatar.src = review.avatar;
    } else {
        const placeholder = document.createElement("span");
        placeholder.className = "review-avatar-placeholder";
        placeholder.setAttribute("aria-hidden", "true");
        avatar.replaceWith(placeholder);
    }
    if (!isPersonal) {
        card.querySelector(".review-name > strong").innerText = review.author;
    }
    card.querySelector(".review-time").innerText = review.dateLabel ?? (review.daysAgo === 0 ? "오늘" : review.daysAgo + "일 전");
    card.querySelector(".review-rating strong").innerText = review.rating.toFixed(1);
    card.querySelector(".review-rating").setAttribute("aria-label", "5점 만점에 " + review.rating + "점");
    card.querySelector(".review-text").innerText = review.text;
    card.querySelector(".review-like-count").innerText = review.likes;
    const poster = card.querySelector(".review-poster");
    if (isPersonal) {
        poster.remove();
    } else {
        poster.src = movie.poster;
        poster.alt = movie.title + " 포스터";
    }
    const title = card.querySelector(".review-film-title");
    const link = document.createElement("a");
    link.href = movie.detail;
    link.innerText = movie.title;
    title.appendChild(link);
    return card;
}
