const ranking = document.querySelector(".ranking-movies");
const statusTabs = document.querySelectorAll('input[name="movie-status"]');
const rankingMovieCount = 10;

function daysUntilRelease(releaseDate) {
    const today = new Date();
    const todayDate = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
    const release = new Date(releaseDate);
    return (release.getTime() - todayDate) / (24 * 60 * 60 * 1000);
}

function fillRanking(movies) {
    const cards = [];
    for (let i = 0; movies.length > 0 && i < rankingMovieCount; i++) {
        cards.push(movies[i % movies.length]);
    }
    return cards;
}

function makeMovieCard(movie, rank, status) {
    const card = document.createElement("article");
    card.className = "movie-card";
    card.innerHTML = '<a class="movie-poster" title="영화 상세 보기">' +
        '<img class="poster-image" alt=""><span class="movie-rank"></span>' +
        '<span class="age-rating"><img alt=""></span>' +
        '<div class="movie-overlay"><p class="movie-summary"></p>' +
        '<div class="movie-review">평점 <strong></strong></div></div></a>' +
        '<h3 class="movie-title"></h3>';

    const poster = card.querySelector(".poster-image");
    const age = card.querySelector(".age-rating img");
    const rankLabel = card.querySelector(".movie-rank");

    card.querySelector(".movie-poster").href = movie.detail;
    poster.src = movie.poster;
    poster.alt = movie.title + " 포스터";
    age.src = movie.ageIcon;
    age.alt = movie.ageLabel;
    if (status === "coming-soon") {
        rankLabel.className = "movie-countdown";
        rankLabel.innerText = "D-" + daysUntilRelease(movie.releaseDate);
    } else {
        rankLabel.innerText = rank;
        rankLabel.hidden = status !== "now";
    }
    card.querySelector(".movie-summary").innerText = movie.summary;
    card.querySelector(".movie-review strong").innerText = movie.rating;
    card.querySelector(".movie-title").innerText = movie.title;

    const actions = document.createElement("div");
    actions.className = "movie-actions";
    actions.innerHTML = '<a class="btn-booking" href="4_CINEON_timetable.html">예매하기</a>';
    if (movie.likes !== null) {
        actions.innerHTML = '<label class="movie-like"><input type="checkbox">' +
            '<img class="movie-like-off movie-heart" src="images/4_icon_heart_off.svg" alt="" width="20" height="20">' +
            '<img class="movie-like-on movie-heart" src="images/4_icon_heart_on.svg" alt="" width="20" height="20">' +
            '<span class="movie-like-count"></span></label>' + actions.innerHTML;

        const like = actions.querySelector("input");
        like.setAttribute("aria-label", movie.title + " 찜하기");
        actions.querySelector(".movie-like-count").innerText = movie.likes;
        like.checked = isMovieWished(movie.poster);
        like.addEventListener("change", function () {
            setMovieWished(movie.poster, like.checked);
            refreshHomeHearts();
        });
        like.dataset.wishPoster = movie.poster;
    }
    actions.querySelector(".btn-booking").addEventListener("click", function () {
        localStorage.setItem("cineon_selectedMovie", movie.id);
    });
    card.appendChild(actions);
    return card;
}

function refreshHomeHearts() {
    for (const like of ranking.querySelectorAll("input[data-wish-poster]")) {
        like.checked = isMovieWished(like.dataset.wishPoster);
    }
}

window.addEventListener("storage", refreshHomeHearts);
window.addEventListener("pageshow", refreshHomeHearts);
menuLogout.addEventListener("click", refreshHomeHearts);

function setupSlider(section, makeCard = makeMovieCard) {
    const list = section.querySelector(".movie-list");
    const previous = section.querySelector(".movie-prev");
    const next = section.querySelector(".movie-next");
    const message = section.querySelector(".movie-message");

    function updateArrows() {
        previous.disabled = list.scrollLeft <= 1;
        next.disabled = list.scrollLeft + list.clientWidth >= list.scrollWidth - 1;
    }

    function move(direction) {
        const cards = list.querySelectorAll(".movie-card");
        if (cards.length > 1) {
            const step = cards[1].offsetLeft - cards[0].offsetLeft;
            list.scrollLeft += step * direction;
        }
    }

    previous.addEventListener("click", function () { move(-1); });
    next.addEventListener("click", function () { move(1); });
    list.addEventListener("scroll", updateArrows);
    window.addEventListener("resize", updateArrows);

    return function (movies, status, emptyMessage) {
        list.innerHTML = "";
        for (let i = 0; i < movies.length; i++) {
            list.appendChild(makeCard(movies[i], i + 1, status));
        }
        message.innerText = emptyMessage;
        message.hidden = movies.length > 0;
        list.scrollTo({ left: 0, behavior: "instant" });
        updateArrows();
    };
}

const showRanking = setupSlider(ranking);
const reviewSlider = document.querySelector(".review-slider");
const showReviews = setupSlider(reviewSlider, movie => makeReviewCard(movie));

function makeHomeMovie(movie, reviews) {
    let review = null;
    for (const item of reviews) {
        if (item.movie === movie.id && review === null) {
            review = {
                author: item.author,
                avatar: item.avatar,
                rating: item.rating,
                text: item.text,
                daysAgo: daysAgo(item.date),
                likes: item.likes
            };
        }
    }
    return {
        id: movie.id,
        title: movie.title,
        poster: movie.poster,
        detail: movie.detail || "#",
        ageIcon: ageFile(movie.age),
        ageLabel: ageText(movie.age),
        summary: movie.summary,
        rating: movie.rating,
        likes: likeText(movie.likes),
        releaseDate: movie.release,
        status: movie.status,
        review: review
    };
}

function fetchHomeJson(path) {
    return fetch(path).then(function (response) {
        if (!response.ok) {
            throw new Error(path + ": HTTP " + response.status);
        }
        return response.json();
    });
}

function renderHomeSections(data) {
    function updateCurationCopy() {
        const copy = getUser() ? data.home.curationCopy.member : data.home.curationCopy.guest;
        const category = document.querySelector(".curation-category");
        category.textContent = copy.category || "";
        category.hidden = !copy.category;
        document.querySelector(".curation-title").textContent = copy.title;
        const summary = document.querySelector(".curation-summary");
        summary.replaceChildren(...copy.summary.map(function (text) {
            const paragraph = document.createElement("p");
            paragraph.textContent = text;
            return paragraph;
        }));
    }
    updateCurationCopy();
    window.addEventListener("pageshow", updateCurationCopy);
    window.addEventListener("storage", function (event) {
        if (event.key === authSessionKey || event.key === null) {
            updateCurationCopy();
        }
    });
    menuLogout?.addEventListener("click", updateCurationCopy);

    const support = document.querySelector(".support-links");
    for (const item of data.supportLinks) {
        const link = document.createElement("a");
        link.href = item.href;
        link.title = item.label;
        const icon = document.createElement("img");
        icon.src = item.image;
        icon.alt = "";
        const label = document.createElement("span");
        label.textContent = item.label;
        link.append(icon, label);
        support.appendChild(link);
    }
    const featured = document.querySelector(".curation-featured");
    const curationCards = document.querySelector(".curation-cards");
    data.home.curation.forEach(function (id, index) {
        const movie = findById(data.movies, id);
        if (!movie) {
            return;
        }
        const poster = document.createElement("a");
        poster.className = "movie-poster";
        poster.href = movie.detail || "#";
        poster.title = movie.title;
        const image = document.createElement("img");
        image.src = movie.poster;
        image.alt = movie.title + " 포스터";
        poster.appendChild(image);
        if (index === 0) {
            featured.appendChild(poster);
        } else {
            const card = document.createElement("article");
            card.className = "curation-card";
            card.appendChild(poster);
            curationCards.appendChild(card);
        }
    });

    const eventList = document.querySelector(".event-list");
    for (const event of data.home.events) {
        const card = document.createElement("a");
        card.className = "event-card";
        card.href = "#";
        card.title = "이벤트 상세 보기";
        card.innerHTML = '<div class="event-image"><img alt=""></div>' +
            '<div class="event-info"><span class="event-category"></span><h3 class="event-title"></h3></div>';
        const image = card.querySelector("img");
        image.src = event.image;
        image.alt = event.alt;
        card.querySelector(".event-category").textContent = event.category;
        card.querySelector(".event-title").textContent = event.title;
        eventList.appendChild(card);
    }

    const noticeList = document.querySelector(".notice-list");
    for (const notice of data.home.notices) {
        const item = document.createElement("li");
        item.innerHTML = '<a class="notice-card" href="#" title="공지사항 상세 보기">' +
            '<h3 class="notice-title"></h3><time></time></a>';
        item.querySelector(".notice-title").textContent = notice.title;
        const date = item.querySelector("time");
        date.dateTime = notice.date;
        date.textContent = notice.date.split("-").join(".");
        noticeList.appendChild(item);
    }
}

let siteData = null;
Promise.all([
    fetchHomeJson("data/4_CINEON_data.json"),
    fetchHomeJson("data/4_CINEON_history.json")
])
    .then(function ([data, history]) {
        siteData = data;
        const catalog = data.movies.map(function (movie) {
            return makeHomeMovie(movie, history.reviews);
        });
        const now = catalog.filter(movie => movie.status !== "soon");
        const upcoming = [];
        for (const screening of data.upcoming) {
            const movie = findById(catalog, screening.movie);
            if (movie && daysUntilRelease(screening.release) > 0) {
                upcoming.push({ ...movie, releaseDate: screening.release });
            }
        }
        upcoming.sort(function (first, second) {
            return new Date(first.releaseDate) - new Date(second.releaseDate);
        });

        const current = fillRanking(now);
        const upcomingRanking = fillRanking(upcoming);
        renderHomeSections(data);
        setupSearch();
        setupNearby(loadReservations(history.reservations));

        function updateRanking() {
            const status = document.querySelector('input[name="movie-status"]:checked').value;
            const list = status === "coming-soon" ? upcomingRanking : current;
            showRanking(list, status, "등록된 상영 예정작이 없습니다.");
        }

        for (let i = 0; i < statusTabs.length; i++) {
            statusTabs[i].addEventListener("change", updateRanking);
        }
        updateRanking();

        const reviews = now.filter(function (movie) {
            return movie.review;
        });
        showReviews(reviews, "", "등록된 관람평이 없습니다.");
    })
    .catch(function (error) {
        console.error("홈 데이터 로드 오류:", error);
        nearby_list.innerHTML = '<li class="nearby-empty">상영 정보를 불러오지 못했습니다.</li>';
        const message = "영화 목록을 불러오지 못했습니다. 페이지를 다시 열어 주세요.";
        showRanking([], "now", message);
        showReviews([], "", "관람평을 불러오지 못했습니다.");
    });

const movie_input = document.getElementById("movie-search-input");
const theater_input = document.getElementById("theater-search-input");
const nearbyTheater = document.getElementById("nearby-theater");
let nearbyTheaterId = "";
const nearby_list = document.getElementById("nearby-movies");

function searchMovie() {
    const word = movie_input.value;
    if (!word) {
        alert("영화명을 입력해 주세요.");
        movie_input.focus();
        return;
    }
    for (const movie of siteData.movies) {
        if (movie.title.indexOf(word) >= 0) {
            location.href = movie.detail || "#";
            return;
        }
    }
    alert(`'${word}' 검색 결과가 없습니다.`);
}

function searchTheater() {
    const word = theater_input.value;
    if (!word) {
        alert("영화관명을 입력해 주세요.");
        theater_input.focus();
        return;
    }
    for (const theater of siteData.theaters) {
        if (theater.name.indexOf(word) >= 0) {
            localStorage.setItem("cineon_selectedTheater", theater.id);
            location.href = "4_CINEON_timetable.html";
            return;
        }
    }
    alert(`'${word}' 영화관이 없습니다. 강남점, 신촌점, 수원점, 서면점 중에서 찾아 주세요.`);
}

function setupSearch() {
    document.getElementById("movie-search-btn").addEventListener("click", searchMovie);
    document.getElementById("theater-search-btn").addEventListener("click", searchTheater);
    movie_input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            searchMovie();
        }
    });
    theater_input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            searchTheater();
        }
    });
    focusSearch();
}

function focusSearch() {
    if (location.hash === "#search") {
        movie_input.scrollIntoView({ block: "center" });
        movie_input.focus();
    }
}

window.addEventListener("hashchange", focusSearch);

function todayType() {
    const day = new Date().getDay();
    if (day === 6) {
        return "토";
    } else if (day === 0) {
        return "일";
    }
    return "평일";
}

function drawNearby(reservations) {
    const theater = findById(siteData.theaters, nearbyTheaterId);

    const now = new Date();
    const now_minutes = now.getHours() * 60 + now.getMinutes();
    const list = [];
    for (const schedule of siteData.schedules) {
        if (schedule.theater === theater.id && hasItem(schedule.days, todayType()) && toMinutes(schedule.start) > now_minutes) {
            list.push(schedule);
        }
    }
    for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
            if (toMinutes(list[j].start) < toMinutes(list[i].start)) {
                const temp = list[i];
                list[i] = list[j];
                list[j] = temp;
            }
        }
    }

    if (list.length === 0) {
        nearby_list.innerHTML = `
            <li class="nearby-empty-card">
                <div class="nearby-empty-copy">
                    <strong>오늘 남은 상영이 없어요</strong>
                    <p>선택한 영화관의 내일 상영시간을 확인해 보세요.</p>
                </div>
                <a class="nearby-tomorrow" href="4_CINEON_timetable.html?day=tomorrow&amp;theater=${encodeURIComponent(theater.id)}">
                    내일 상영시간표 보기 <span aria-hidden="true">›</span>
                </a>
            </li>`;
        return;
    }

    let html = "";
    for (let i = 0; i < list.length && i < 4; i++) {
        const schedule = list[i];
        const movie = findById(siteData.movies, schedule.movie);
        let booked = schedule.sold.length;
        for (const item of reservations) {
            if (item.schedule === schedule.id && item.date === todayText(0) && !item.canceled) {
                booked = booked + item.seats.length;
            }
        }
        const end = toTime(toMinutes(schedule.start) + movie.runtime);
        html += `
            <li class="nearby-movie">
                <img class="nearby-poster" src="${movie.poster}" alt="${movie.title} 포스터" width="52" height="52">
                <img class="nearby-age" src="${ageFile(movie.age)}" alt="${ageText(movie.age)}" width="18" height="18">
                <h3 title="${movie.title}">${movie.title}</h3>
                <a class="nearby-session" href="4_CINEON_timetable.html" data-movie="${movie.id}" title="${movie.title} ${schedule.start} 상영시간표 보기">
                    <strong><time datetime="${schedule.start}">${schedule.start}</time></strong><span class="nearby-end">- <time datetime="${end}">${end}</time></span>
                    <span class="nearby-hall">${schedule.screen}</span>
                    <span class="nearby-seats"><strong>${schedule.seats - booked}</strong><span>/ ${schedule.seats}석</span></span>
                </a>
            </li>`;
    }
    nearby_list.innerHTML = html;

    for (const session of nearby_list.querySelectorAll(".nearby-session")) {
        session.addEventListener("click", () => {
            localStorage.setItem("cineon_selectedTheater", nearbyTheaterId);
            localStorage.setItem("cineon_selectedMovie", session.getAttribute("data-movie"));
        });
    }
}

function setupNearby(reservations) {
    const trigger = nearbyTheater.querySelector("summary");
    const name = nearbyTheater.querySelector(".nearby-theater-name");
    const options = nearbyTheater.querySelector(".nearby-theater-options");
    for (const theater of siteData.theaters) {
        const item = document.createElement("li");
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.theaterId = theater.id;
        button.textContent = theater.region + " " + theater.name;
        item.appendChild(button);
        options.appendChild(item);
    }
    const buttons = options.querySelectorAll("button");

    function selectTheater(theater) {
        nearbyTheaterId = theater.id;
        name.textContent = "CINE:ON " + theater.name;
        for (const button of buttons) {
            button.setAttribute("aria-pressed", String(button.dataset.theaterId === theater.id));
        }
        drawNearby(reservations);
    }

    const savedTheater = localStorage.getItem("cineon_homeTheater");
    selectTheater(findById(siteData.theaters, savedTheater) || siteData.theaters[0]);
    for (const button of buttons) {
        button.addEventListener("click", function () {
            selectTheater(findById(siteData.theaters, button.dataset.theaterId));
            localStorage.setItem("cineon_homeTheater", nearbyTheaterId);
            nearbyTheater.open = false;
            trigger.focus();
        });
    }
    document.addEventListener("click", function (event) {
        if (!nearbyTheater.contains(event.target)) {
            nearbyTheater.open = false;
        }
    });
    nearbyTheater.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && nearbyTheater.open) {
            nearbyTheater.open = false;
            trigger.focus();
        }
    });
}
