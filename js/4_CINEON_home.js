const ranking = document.querySelector(".ranking-movies");
const exclusive = document.querySelector(".exclusive-movies");
const statusTabs = document.querySelectorAll('input[name="movie-status"]');

function daysUntilRelease(releaseDate) {
    const today = new Date();
    const todayDate = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
    const release = new Date(releaseDate);
    return (release.getTime() - todayDate) / (24 * 60 * 60 * 1000);
}

function releaseCountdown(releaseDate) {
    const days = daysUntilRelease(releaseDate);
    if (days > 0) {
        return "D-" + days;
    }
    return days === 0 ? "D-DAY" : "개봉";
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
        rankLabel.innerText = releaseCountdown(movie.releaseDate);
    } else {
        rankLabel.innerText = rank;
        rankLabel.hidden = status !== "now";
    }
    card.querySelector(".movie-summary").innerText = movie.summary;
    card.querySelector(".movie-review strong").innerText = movie.rating;
    card.querySelector(".movie-title").innerText = movie.title;

    if (status !== "exclusive") {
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
                if (!setMovieWished(movie.poster, like.checked)) {
                    like.checked = false;
                }
            });
            like.dataset.wishPoster = movie.poster;
        }
        actions.querySelector(".btn-booking").addEventListener("click", function () {
            localStorage.setItem("cineon_selectedMovie", movie.id);
        });
        card.appendChild(actions);
    }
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

function makeReviewCard(movie) {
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
        '<span><img src="images/4_icon_thumb_up.svg" alt="좋아요" width="18" height="18"><span class="review-like-count"></span></span>' +
        '<span><img src="images/4_icon_comment.svg" alt="댓글" width="18" height="18"><span class="review-comment-count"></span></span></footer>';

    card.querySelector(".review-avatar").src = review.avatar;
    card.querySelector(".review-byline strong").innerText = review.author;
    card.querySelector(".review-time").innerText = review.daysAgo === 0 ? "오늘" : review.daysAgo + "일 전";
    card.querySelector(".review-rating strong").innerText = review.rating.toFixed(1);
    card.querySelector(".review-rating").setAttribute("aria-label", "5점 만점에 " + review.rating + "점");
    card.querySelector(".review-text").innerText = review.text;
    card.querySelector(".review-like-count").innerText = review.likes;
    card.querySelector(".review-comment-count").innerText = review.comments;
    card.querySelector(".review-poster").src = movie.poster;
    const title = card.querySelector(".review-film-title");
    title.innerText = movie.title;
    if (movie.detail !== "#") {
        const link = document.createElement("a");
        link.href = movie.detail;
        link.innerText = movie.title;
        title.innerText = "";
        title.appendChild(link);
    }
    return card;
}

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
const showExclusive = setupSlider(exclusive);
const reviewSlider = document.querySelector(".review-slider");
const reviewMore = document.querySelector(".review-more");
const showReviews = setupSlider(reviewSlider, makeReviewCard);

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
                likes: item.likes,
                comments: item.comments
            };
        }
    }
    let detail = movie.detail;
    if (!detail) {
        detail = "4_CINEON_timetable.html";
    }
    return {
        id: movie.id,
        title: movie.title,
        poster: movie.poster,
        detail: detail,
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

let siteData = null;
fetch("data/4_CINEON_data.json")
    .then(function (response) {
        return response.json();
    })
    .then(function (data) {
        siteData = data;
        return fetch("data/4_CINEON_history.json");
    })
    .then(function (response) {
        return response.json();
    })
    .then(function (history) {
        setupSearch();
        setupNearby(loadReservations(history.reservations));
        const movies = { now: [] };
        const upcoming = [];
        for (const movie of siteData.movies) {
            const homeMovie = makeHomeMovie(movie, history.reviews);
            const days = daysUntilRelease(movie.release);
            if (movie.status === "soon" && days >= 0) {
                upcoming.push(homeMovie);
            } else if (movie.status === "now" && days <= 0) {
                movies.now.push(homeMovie);
            }
        }
        upcoming.sort((first, second) => first.releaseDate.localeCompare(second.releaseDate));

        function updateRanking() {
            const status = document.querySelector('input[name="movie-status"]:checked').value;
            if (status === "coming-soon") {
                showRanking(upcoming, status, "등록된 상영 예정작이 없습니다.");
            } else {
                showRanking(movies.now, status, "등록된 현재 상영작이 없습니다.");
            }
        }

        for (let i = 0; i < statusTabs.length; i++) {
            statusTabs[i].addEventListener("change", updateRanking);
        }
        updateRanking();
        showExclusive(movies.now, "exclusive", "등록된 영화가 없습니다.");

        const reviews = movies.now.filter(function (movie) {
            return movie.review;
        });
        showReviews(reviews, "", "등록된 관람평이 없습니다.");
        reviewMore.disabled = reviews.length === 0;
        reviewMore.addEventListener("click", function () {
            const expanded = reviewSlider.classList.toggle("reviews-expanded");
            reviewMore.setAttribute("aria-expanded", expanded);
            showReviews(reviews, "", "등록된 관람평이 없습니다.");
        });
    })
    .catch(function () {
        const message = "영화 목록을 불러오지 못했습니다. 페이지를 다시 열어 주세요.";
        showRanking([], "now", message);
        showExclusive([], "exclusive", message);
        showReviews([], "", "관람평을 불러오지 못했습니다.");
    });

for (const poster of document.querySelectorAll(".curation-section .movie-poster")) {
    poster.addEventListener("click", () => {
        localStorage.setItem("cineon_selectedMovie", poster.getAttribute("data-movie"));
    });
}

const movie_input = document.getElementById("movie-search-input");
const theater_input = document.getElementById("theater-search-input");
const nearby_select = document.getElementById("nearby-theater");
const nearby_list = document.getElementById("nearby-movies");
const nearby_link = document.getElementById("nearby-theater-link");

function searchMovie() {
    const word = movie_input.value;
    if (!word) {
        alert("영화명을 입력해 주세요.");
        movie_input.focus();
        return;
    }
    for (const movie of siteData.movies) {
        if (movie.title.indexOf(word) >= 0) {
            if (movie.detail) {
                location.href = movie.detail;
            } else {
                localStorage.setItem("cineon_selectedMovie", movie.id);
                location.href = "4_CINEON_timetable.html";
            }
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
    const theater = findById(siteData.theaters, nearby_select.value);
    document.getElementById("nearby-theater-name").innerText = "CINE:ON " + theater.name;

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
        nearby_list.innerHTML = `<li class="nearby-empty">오늘 남은 상영이 없습니다. <a href="4_CINEON_timetable.html">내일 상영시간표 보기</a></li>`;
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
            localStorage.setItem("cineon_selectedTheater", nearby_select.value);
            localStorage.setItem("cineon_selectedMovie", session.getAttribute("data-movie"));
        });
    }
}

function setupNearby(reservations) {
    let options = "";
    for (const theater of siteData.theaters) {
        options += `<option value="${theater.id}">${theater.region} ${theater.name}</option>`;
    }
    nearby_select.innerHTML = options;
    nearby_select.value = localStorage.getItem("cineon_homeTheater") || "gangnam";

    nearby_select.addEventListener("change", () => {
        localStorage.setItem("cineon_homeTheater", nearby_select.value);
        drawNearby(reservations);
    });
    nearby_link.addEventListener("click", () => {
        localStorage.setItem("cineon_selectedTheater", nearby_select.value);
    });
    drawNearby(reservations);
}
