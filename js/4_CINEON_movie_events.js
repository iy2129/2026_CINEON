const movieMain = document.querySelector(".movie-detail-page");
const movieId = new URLSearchParams(window.location.search).get("movie");

function setupMovieTabs() {
    const tabBar = movieMain.querySelector(".movie-tab-bar");
    const tabsStart = movieMain.querySelector(".movie-tabs-start");
    const tabs = Array.from(tabBar.querySelectorAll('[role="tab"]'));
    const overview = movieMain.querySelector(".movie-overview-panel");
    const sectionLinks = overview.querySelectorAll(".movie-section-nav a");

    function selectTab(selectedTab) {
        for (const tab of tabs) {
            const selected = tab === selectedTab;
            tab.setAttribute("aria-selected", String(selected));
            tab.tabIndex = selected ? 0 : -1;
            document.getElementById(tab.getAttribute("aria-controls")).hidden = !selected;
        }
    }

    function activateTab(tab) {
        if (tab.getAttribute("aria-selected") === "true") {
            return;
        }

        const wasSticky = tabsStart.getBoundingClientRect().top < tabBar.getBoundingClientRect().top;
        selectTab(tab);
        if (wasSticky) {
            tabsStart.scrollIntoView({ behavior: "instant" });
        }
    }

    function syncSectionLink() {
        const hash = window.location.hash;
        if (hash === "#movie-panel-reviews") {
            selectTab(tabs[1]);
            return;
        }
        const currentSection = hash || "#movie-overview";
        for (const link of sectionLinks) {
            if (link.getAttribute("href") === currentSection) {
                link.setAttribute("aria-current", "location");
            } else {
                link.removeAttribute("aria-current");
            }
        }

        const target = document.getElementById(hash.slice(1));
        if (overview.hidden && overview.contains(target)) {
            selectTab(tabs[0]);
            target.scrollIntoView();
        }
    }

    for (const tab of tabs) {
        tab.addEventListener("click", function () {
            activateTab(tab);
        });
    }

    tabBar.addEventListener("keydown", function (event) {
        const index = tabs.indexOf(event.target);
        if (index < 0) {
            return;
        }

        let nextIndex;
        switch (event.key) {
            case "ArrowLeft":
                nextIndex = (index - 1 + tabs.length) % tabs.length;
                break;
            case "ArrowRight":
                nextIndex = (index + 1) % tabs.length;
                break;
            case "Home":
                nextIndex = 0;
                break;
            case "End":
                nextIndex = tabs.length - 1;
                break;
            default:
                return;
        }
        event.preventDefault();
        const nextTab = tabs[nextIndex];
        activateTab(nextTab);
        nextTab.focus({ preventScroll: true });
    });

    tabBar.hidden = false;
    syncSectionLink();
    if (window.location.hash === "#movie-panel-reviews") {
        requestAnimationFrame(() => tabsStart.scrollIntoView({ behavior: "instant" }));
    }
    window.addEventListener("hashchange", syncSectionLink);
}

<<<<<<< HEAD
setupMovieTabs();

const eventSection = movieMain.querySelector(".movie-events-section");
const eventList = eventSection.querySelector(".event-list");
const eventCount = eventSection.querySelector(".movie-event-count");
const eventMessage = eventSection.querySelector(".event-message");

function getToday() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return [year, month, day].join("-");
}

function formatEventDate(date) {
    const [year, month, day] = date.split("-");
    const weekday = "일월화수목금토"[new Date(date + "T00:00:00").getDay()];
    return year.slice(2) + "." + month + "." + day + "(" + weekday + ")";
}

function createEventCard(movieEvent) {
    const entry = document.createElement("div");
    entry.className = "event-entry";
    entry.innerHTML = `
        <a class="event-card" href="#" title="이벤트 상세 보기">
            <div class="event-image"><img alt=""></div>
            <div class="event-info">
                <span class="event-category"></span>
                <h3 class="event-title"></h3>
                <p class="event-period"></p>
            </div>
        </a>
    `;

    const image = entry.querySelector("img");
    image.src = movieEvent.image;
    image.alt = movieEvent.title + " 이벤트 이미지";
    entry.querySelector(".event-category").textContent = movieEvent.category;
    entry.querySelector(".event-title").textContent = movieEvent.title;
    entry.querySelector(".event-period").textContent =
        formatEventDate(movieEvent.startDate) + " ~ " + formatEventDate(movieEvent.endDate);
    return entry;
}

eventList.addEventListener("click", function (event) {
    if (event.target.closest('.event-card[href="#"]')) {
        event.preventDefault();
    }
});

function renderEvents(movieEvents) {
    const today = getToday();
    const ongoingEvents = movieEvents.filter(function (movieEvent) {
        return movieEvent.startDate <= today && today <= movieEvent.endDate;
    });

    eventList.replaceChildren();
    for (const movieEvent of ongoingEvents) {
        eventList.appendChild(createEventCard(movieEvent));
    }

    eventCount.textContent = ongoingEvents.length > 0 ? "(" + ongoingEvents.length + ")" : "";
    eventMessage.textContent = ongoingEvents.length === 0 ? "진행 중인 이벤트가 없습니다." : "";
}

=======
>>>>>>> 6102ce172f8b71b030717f81b1f1591f05ba037d
function fetchMovieJson(path) {
    return fetch(path).then(function (response) {
        if (!response.ok) {
            throw new Error("HTTP " + response.status);
        }
        return response.json();
    });
}

<<<<<<< HEAD
const movieCatalog = fetchMovieJson("data/4_CINEON_data.json");

eventMessage.textContent = "이벤트를 불러오는 중입니다.";
movieCatalog
    .then(function (data) {
        if (!data.events || !Array.isArray(data.events[movieId])) {
            throw new Error("영화별 이벤트 목록이 없습니다.");
=======
function setupMovieEvents(movieEvents) {
    const eventSection = movieMain.querySelector(".movie-events-section");
    const eventList = eventSection.querySelector(".event-list");
    const eventCount = eventSection.querySelector(".movie-event-count");
    const eventMessage = eventSection.querySelector(".event-message");

    function getToday() {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");
        return [year, month, day].join("-");
    }

    function formatEventDate(date) {
        const [year, month, day] = date.split("-");
        const weekday = "일월화수목금토"[new Date(date + "T00:00:00").getDay()];
        return year.slice(2) + "." + month + "." + day + "(" + weekday + ")";
    }

    function createEventCard(movieEvent) {
        const entry = document.createElement("div");
        entry.className = "event-entry";
        entry.innerHTML = `
            <a class="event-card" href="#" title="이벤트 상세 보기">
                <div class="event-image"><img alt=""></div>
                <div class="event-info">
                    <span class="event-category"></span>
                    <h3 class="event-title"></h3>
                    <p class="event-period"></p>
                </div>
            </a>
        `;

        entry.querySelector("img").src = movieEvent.image;
        entry.querySelector(".event-category").textContent = movieEvent.category;
        entry.querySelector(".event-title").textContent = movieEvent.title;
        entry.querySelector(".event-period").textContent =
            formatEventDate(movieEvent.startDate) + " ~ " + formatEventDate(movieEvent.endDate);
        return entry;
    }

    eventList.addEventListener("click", function (event) {
        if (event.target.closest('.event-card[href="#"]')) {
            event.preventDefault();
>>>>>>> 6102ce172f8b71b030717f81b1f1591f05ba037d
        }
    });

    function renderEvents(movieEvents) {
        const today = getToday();
        const ongoingEvents = movieEvents.filter(function (movieEvent) {
            return movieEvent.startDate <= today && today <= movieEvent.endDate;
        });

        eventList.replaceChildren();
        for (const movieEvent of ongoingEvents) {
            eventList.appendChild(createEventCard(movieEvent));
        }

        eventCount.textContent = ongoingEvents.length > 0 ? "(" + ongoingEvents.length + ")" : "";
        eventMessage.textContent = ongoingEvents.length === 0 ? "진행 중인 이벤트가 없습니다." : "";
    }

    renderEvents(Array.isArray(movieEvents) ? movieEvents : []);
}

function setupMovieLike() {
    const movieLikeButton = movieMain.querySelector(".detail-like");
    const movieLikePoster = movieMain.querySelector(".movie-poster img").getAttribute("src");

    function restoreMovieLike() {
        try {
            const liked = isMovieWished(movieLikePoster);
            movieLikeButton.setAttribute("aria-pressed", String(liked));
        } catch (error) {
            console.warn("찜 상태를 불러오지 못했습니다.", error);
        }
    }

    restoreMovieLike();
    movieLikeButton.disabled = false;

    movieLikeButton.addEventListener("click", function () {
        const liked = movieLikeButton.getAttribute("aria-pressed") !== "true";
        try {
            if (setMovieWished(movieLikePoster, liked)) {
                movieLikeButton.setAttribute("aria-pressed", String(liked));
            }
        } catch (error) {
            console.warn("찜 상태를 저장하지 못했습니다.", error);
        }
    });

    window.addEventListener("pageshow", function (event) {
        if (event.persisted) {
            restoreMovieLike();
        }
    });

    window.addEventListener("storage", function (event) {
        if (event.key === authSessionKey || event.key === movieWishKey(movieLikePoster) || event.key === null) {
            restoreMovieLike();
        }
    });
    menuLogout.addEventListener("click", restoreMovieLike);
}

function setupMovieMediaViewer() {
    const stillcuts = movieMain.querySelectorAll(".stillcut-link");
    const trailers = movieMain.querySelectorAll(".trailer-preview");
    const viewer = document.createElement("dialog");
    if (typeof viewer.showModal !== "function") {
        return;
    }

    viewer.className = "movie-media-viewer";
    viewer.innerHTML = `
        <div class="movie-media-viewer-content">
            <div class="movie-media-viewer-stage"></div>
            <div class="movie-media-viewer-controls">
                <button type="button" class="movie-media-prev" aria-label="이전 항목">‹</button>
                <button type="button" class="movie-media-next" aria-label="다음 항목">›</button>
                <button type="button" class="movie-media-close" aria-label="닫기" autofocus>×</button>
            </div>
            <p class="movie-media-caption" role="status"></p>
            <a class="movie-media-original" target="_blank" rel="noopener" hidden>유튜브에서 보기 (새 탭)</a>
        </div>
    `;
    document.body.appendChild(viewer);

    const stage = viewer.querySelector(".movie-media-viewer-stage");
    const caption = viewer.querySelector(".movie-media-caption");
    const original = viewer.querySelector(".movie-media-original");
    let links;
    let isTrailer;
    let currentIndex;

    function showMedia(index) {
        currentIndex = (index + links.length) % links.length;
        const link = links[currentIndex];
        let title;

        if (isTrailer) {
            const videoId = new URL(link.href).pathname.slice(1);
            title = link.closest(".trailer-card").querySelector("figcaption").textContent.trim();
            const player = document.createElement("iframe");
            player.title = title;
            player.src = "https://www.youtube.com/embed/" + videoId;
            player.referrerPolicy = "strict-origin-when-cross-origin";
            player.allowFullscreen = true;
            stage.replaceChildren(player);
            original.href = link.href;
        } else {
            const image = document.createElement("img");
            title = link.querySelector("img").alt;
            image.src = link.getAttribute("href");
            image.alt = title;
            stage.replaceChildren(image);
        }

        caption.textContent = title + " (" + (currentIndex + 1) + " / " + links.length + ")";
    }

    function connectLinks(items, showTrailer) {
        items.forEach(function (link, index) {
            link.setAttribute("aria-haspopup", "dialog");
            if (!showTrailer) {
                link.title = "이미지 확대 보기";
            }
            link.addEventListener("click", function (event) {
                if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
                    return;
                }
                event.preventDefault();
                links = items;
                isTrailer = showTrailer;
                original.hidden = !isTrailer;
                viewer.setAttribute("aria-label", isTrailer ? "무비클립" : "포스터/스틸컷");
                link.focus({ preventScroll: true });
                showMedia(index);
                viewer.showModal();
            });
        });
    }

    connectLinks(stillcuts, false);
    connectLinks(trailers, true);

    viewer.querySelector(".movie-media-prev").addEventListener("click", function () {
        showMedia(currentIndex - 1);
    });
    viewer.querySelector(".movie-media-next").addEventListener("click", function () {
        showMedia(currentIndex + 1);
    });
    viewer.querySelector(".movie-media-close").addEventListener("click", function () {
        viewer.close();
    });

    viewer.addEventListener("click", function (event) {
        if (event.target === viewer) {
            viewer.close();
        }
    });
    viewer.addEventListener("keydown", function (event) {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            showMedia(currentIndex + (event.key === "ArrowLeft" ? -1 : 1));
        }
    });
    viewer.addEventListener("close", function () {
        if (!viewer.open) {
            stage.replaceChildren();
        }
    });
}

<<<<<<< HEAD
function renderMovieDetails(movie) {
    movieMain.querySelector(".movie-detail-title").textContent = movie.title;
    movieMain.querySelector(".movie-detail-release").textContent = movie.release.replaceAll("-", ".") + " 개봉";
    movieMain.querySelector(".movie-detail-runtime").textContent = movie.runtime + "분";
    movieMain.querySelector(".movie-detail-rating").textContent = movie.rating.toFixed(1);
    movieMain.querySelector(".movie-detail-genres").textContent = movie.genres.join(" / ");
    document.title = movie.title + " | CINE:ON";

    const story = movieMain.querySelector(".movie-description");
    movie.storyLines.forEach(function (line, index) {
        if (index > 0) {
            story.appendChild(document.createElement("br"));
        }
        if (line.emphasis) {
            const emphasis = document.createElement("strong");
            emphasis.textContent = line.text;
            story.appendChild(emphasis);
        } else {
            story.appendChild(document.createTextNode(line.text));
        }
    });

    const trailers = movieMain.querySelector(".trailer-list");
    for (const clip of movie.clips) {
        const card = document.createElement("figure");
        card.className = "trailer-card";
        card.innerHTML = '<a class="trailer-preview" target="_blank" rel="noopener" title="무비클립 재생하기">' +
            '<img alt=""><span class="play-button">▶</span></a><figcaption></figcaption>';
        card.querySelector("a").href = clip.url;
        const image = card.querySelector("img");
        image.src = clip.image;
        image.alt = clip.alt;
        card.querySelector("figcaption").textContent = clip.title;
        trailers.appendChild(card);
    }
    const trailerCount = movieMain.querySelector(".trailer-count");
    if (trailerCount) {
        trailerCount.textContent = "(" + movie.clips.length + ")";
    }

    const gallery = movieMain.querySelector(".stillcut-grid");
    let stillcutCount = 0;
    for (const stillcuts of movie.stillcuts) {
        const column = document.createElement("div");
        column.className = "stillcut-column";
        for (const stillcut of stillcuts) {
            const link = document.createElement("a");
            link.className = "stillcut-link";
            link.href = stillcut.image;
            link.target = "_blank";
            link.rel = "noopener";
            link.title = "이미지 보기 (새 탭 열림)";
            const image = document.createElement("img");
            image.src = stillcut.image;
            image.alt = stillcut.alt;
            link.appendChild(image);
            column.appendChild(link);
            stillcutCount++;
        }
        gallery.appendChild(column);
    }
    movieMain.querySelector(".stillcut-count").textContent = "(" + stillcutCount + ")";
}

movieCatalog.then(function (data) {
    const movie = findById(data.movies, movieId);
    if (!movie) {
        throw new Error("영화 정보를 찾을 수 없습니다.");
    }
    renderMovieDetails(movie);
    setupMovieMediaViewer();
}).catch(function (error) {
    console.error("영화 상세 정보를 불러오지 못했습니다.", error);
});

function setupMovieSeries() {
    const section = movieMain.querySelector(".movie-series-section");
    if (!section) {
=======
function setupMovieSeries(title, movies) {
    if (!Array.isArray(movies) || movies.length === 0) {
>>>>>>> 6102ce172f8b71b030717f81b1f1591f05ba037d
        return;
    }

    const section = movieMain.querySelector(".movie-series-section");
    section.querySelector("h2").textContent = title;

    const list = section.querySelector(".movie-series-list");
    const template = section.querySelector(".movie-series-template");
<<<<<<< HEAD
    movieCatalog
        .then(function (data) {
            const movies = data.series;
            if (!Array.isArray(movies) || movies.length === 0) {
                return;
            }

            movies.sort(function (first, second) {
                return first.releaseDate.localeCompare(second.releaseDate);
            });
            for (const movie of movies) {
                const card = template.content.cloneNode(true);
                const poster = card.querySelector(".movie-series-poster");
                poster.href = movie.detail || "#";
                poster.setAttribute("aria-label", movie.title);
                const image = card.querySelector("img");
                image.src = movie.poster;
                image.alt = movie.title + " 포스터";
                card.querySelector(".movie-series-title").textContent = movie.title;
                const release = card.querySelector("time");
                release.dateTime = movie.releaseDate;
                release.textContent = movie.releaseDate.split("-").join(".") + " 개봉";
                list.appendChild(card);
            }
            section.hidden = false;
        })
        .catch(function (error) {
            console.error("시리즈 영화 로드 오류:", error);
        });
=======
    const sorted = [...movies].sort(function (first, second) {
        return first.releaseDate.localeCompare(second.releaseDate);
    });
    for (const movie of sorted) {
        const card = template.content.cloneNode(true);
        card.querySelector("img").src = movie.poster;
        card.querySelector(".movie-series-title").textContent = movie.title;
        const release = card.querySelector("time");
        release.dateTime = movie.releaseDate;
        release.textContent = movie.releaseDate.split("-").join(".") + " 개봉";
        list.appendChild(card);
    }
    section.hidden = false;
>>>>>>> 6102ce172f8b71b030717f81b1f1591f05ba037d
}

function createMovieReviewCard(review, liked) {
    const card = document.createElement("li");
    card.className = "movie-review-card";
    card.innerHTML = `
        <div class="movie-review-author">
            <img class="movie-review-avatar" alt="" width="36" height="36">
            <div class="movie-review-byline"><strong></strong><span class="movie-review-own-badge" hidden>내 관람평</span><time></time></div>
            <div class="movie-review-reactions">
                <button class="movie-review-like" type="button">
                    <span class="movie-review-like-icon" aria-hidden="true"></span>
                    <svg class="movie-review-like-icon-filled" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                        <path d="M7.21 8.5l5.82-5.77c.43-.45 1.03-.44 1.44-.23.54.28.76.9.6 1.34l-1.08 4.66h6.7c1 0 1.81.81 1.81 1.81v1.62c0 .22-.04.44-.13.67l-2.87 6.76c-.31.7-1 1.14-1.77 1.14H7.21z"/>
                        <rect x="2.5" y="8.5" width="3.5" height="12" rx="1.5"/>
                    </svg>
                    <span class="movie-review-like-count"></span>
                </button>
                <span class="movie-review-score">
                    <img src="images/4_icon_star.svg" alt="평점" width="16" height="16"><span></span>
                </span>
            </div>
        </div>
        <p class="movie-review-text"></p>
    `;

    const authorProfile = followProfiles.find(profile => profile.id === review.authorId);
    card.querySelector(".movie-review-avatar").src = authorProfile?.avatar || review.avatar;
    const author = card.querySelector(".movie-review-byline strong");
    author.textContent = authorProfile?.name || review.author;
    if (authorProfile?.id === "capybara") {
        const profileLink = document.createElement("a");
        profileLink.href = "4_CINEON_mypage.html#profile-capybara";
        profileLink.textContent = author.textContent;
        author.replaceChildren(profileLink);
    }
    const date = card.querySelector("time");
    if (review.isOwn) {
        card.classList.add("movie-review-card-own");
        card.querySelector(".movie-review-own-badge").hidden = false;
        date.dateTime = review.date.toISOString();
        date.textContent = review.date.toLocaleDateString("ko-KR");
        const edit = document.createElement("button");
        edit.type = "button";
        edit.className = "movie-review-edit";
        edit.textContent = "수정";
        card.querySelector(".movie-review-reactions").appendChild(edit);
    } else if (review.daysAgo !== null) {
        date.dateTime = review.date;
        date.textContent = review.daysAgo === 0 ? "오늘" : review.daysAgo + "일 전";
    }
    const score = card.querySelector(".movie-review-score");
    score.querySelector("span").textContent = review.rating.toFixed(1);
    score.title = "5점 만점";
    card.querySelector(".movie-review-text").textContent = review.text;
    const likeButton = card.querySelector(".movie-review-like");
    const likeCount = review.likes + Number(liked);
    likeButton.dataset.reviewId = review.id;
    likeButton.setAttribute("aria-pressed", String(liked));
    likeButton.setAttribute("aria-label", "좋아요 " + likeCount + "개");
    likeButton.title = liked ? "좋아요 취소" : "관람평 좋아요";
    likeButton.querySelector(".movie-review-like-count").textContent = likeCount;
    return card;
}

function getOwnMovieReview() {
    try {
        const username = localStorage.getItem(authSessionKey);
        if (!username) {
            return null;
        }
        const account = readAccount(username);
        const review = readPersonalReview(username, movieId);
        const rating = review?.rating;
        if (!account || !Number.isInteger(rating * 2) || rating < 0.5 || rating > 5) {
            return null;
        }
        const updatedAt = Date.parse(review.updatedAt);
        const createdAt = Date.parse(review.createdAt || review.updatedAt);
        return {
            id: "own:" + username,
            author: account.name,
            isOwn: true,
            date: new Date(Number.isFinite(createdAt) ? createdAt : sampleReviewDate),
            spoiler: review.spoiler === true,
            rating: rating,
            text: review.comment?.trim() || "별점만 남겼어요.",
            daysAgo: Number.isFinite(updatedAt) ? Math.floor(Math.max(0, Date.now() - updatedAt) / 86400000) : null,
            likes: 0,
            avatar: account.avatar || movieLikePoster
        };
    } catch (error) {
        console.warn("내 관람평을 불러오지 못했습니다.", error);
        return null;
    }
}

function setupMovieReviews() {
    const panel = movieMain.querySelector(".movie-review-panel");
    const count = movieMain.querySelector(".movie-review-count");
    const message = panel.querySelector(".movie-review-message");
    const list = panel.querySelector(".movie-review-list");
    const sortSelect = panel.querySelector(".movie-review-sort");
    const hideSpoilers = panel.querySelector(".movie-review-controls input[type=checkbox]");
    const editor = panel.querySelector(".movie-review-editor");
    const submit = editor.querySelector("button[type=submit]");
    const cancel = editor.querySelector(".movie-review-cancel");
    const starOptions = editor.querySelector(".movie-review-star-options");
    const starDisplay = editor.querySelector(".movie-review-star-display");
    const saveStatus = editor.querySelector(".movie-review-save-status");
    const filterButtons = panel.querySelectorAll(".movie-review-filter");
    const reviewLikesKey = "cineon:review-likes:" + movieId;
    let reviews = [];
    let followingOnly = false;
    let editingUser = null;
    let likedReviewIds = readReviewLikes();

    for (let step = 1; step <= 10; step++) {
        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "rating";
        radio.value = step / 2;
        radio.setAttribute("aria-label", radio.value + "점");
        starOptions.appendChild(radio);
    }

    function updateStars() {
        starDisplay.style.setProperty("--rating-fill", Number(editor.elements.rating.value) * 20 + "%");
    }

    function loadEditor(review = null) {
        editor.reset();
        editingUser = review ? getUser() : null;
        editor.elements.rating.value = review?.rating || "";
        editor.elements.comment.value = review?.comment || "";
        editor.elements.spoiler.checked = review?.spoiler === true;
        submit.textContent = review ? "수정 저장" : "등록";
        cancel.hidden = !review;
        saveStatus.textContent = "";
        updateStars();
    }

    starOptions.addEventListener("change", updateStars);
    cancel.addEventListener("click", () => loadEditor());

    editor.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!requireLogin(movieReviewHref(movieId))) {
            return;
        }
        try {
            const username = getUser();
            const previous = readPersonalReview(username, movieId);
            if (previous && editingUser !== username) {
                alert("이미 작성한 관람평이 있어요. 내 관람평의 수정 버튼을 눌러주세요.");
                return;
            }
            const rating = Number(editor.elements.rating.value);
            if (!Number.isInteger(rating * 2) || rating < 0.5 || rating > 5) {
                alert("별점을 먼저 선택해 주세요.");
                starOptions.querySelector("input").focus();
                return;
            }
            const updatedAt = new Date().toISOString();
            localStorage.setItem(personalReviewStorageKey(username, movieId), JSON.stringify({
                rating,
                comment: editor.elements.comment.value.trim(),
                spoiler: editor.elements.spoiler.checked,
                createdAt: previous ? previous.createdAt || previous.updatedAt || sampleReviewDate : updatedAt,
                updatedAt
            }));
            loadEditor();
            renderReviews();
            saveStatus.textContent = "관람평을 저장했어요.";
        } catch (error) {
            saveStatus.textContent = "관람평을 저장하지 못했어요.";
        }
    });

    function readReviewLikes() {
        try {
            const saved = JSON.parse(localStorage.getItem(reviewLikesKey));
            return new Set(Array.isArray(saved) ? saved : []);
        } catch (error) {
            return new Set();
        }
    }

    function renderReviews() {
        const ownReview = getOwnMovieReview();
        const username = followingOnly ? localStorage.getItem(authSessionKey) : null;
        const followed = username ? readFollowedProfileIds(username) : new Set();
        const sortedReviews = reviews.filter(function (review) {
            return (!followingOnly || followed.has(review.authorId)) &&
                (!hideSpoilers.checked || review.spoiler !== true);
        });
        sortedReviews.sort(function (first, second) {
            const recency = (first.daysAgo ?? Number.MAX_SAFE_INTEGER) - (second.daysAgo ?? Number.MAX_SAFE_INTEGER);
            if (sortSelect.value === "likes") {
                const firstLikes = first.likes + Number(likedReviewIds.has(first.id));
                const secondLikes = second.likes + Number(likedReviewIds.has(second.id));
                return secondLikes - firstLikes || recency;
            }
            return recency;
        });
        if (ownReview) {
            sortedReviews.unshift(ownReview);
        }
        count.textContent = "(" + (reviews.length + Number(Boolean(ownReview))) + ")";
        if (sortedReviews.length) {
            message.textContent = "";
        } else if (followingOnly && !username) {
            message.textContent = "로그인하면 팔로잉 관람평을 볼 수 있어요.";
        } else if (hideSpoilers.checked && reviews.some(review =>
            review.spoiler === true && (!followingOnly || followed.has(review.authorId)))) {
            message.textContent = "스포일러를 숨겨 표시할 관람평이 없어요.";
        } else {
            message.textContent = followingOnly
                ? "팔로우한 계정이 이 영화에 남긴 관람평이 없어요."
                : "등록된 관람평이 없습니다.";
        }
        sortSelect.disabled = reviews.length < 2;
        list.replaceChildren(...sortedReviews.map(review => createMovieReviewCard(review, likedReviewIds.has(review.id))));
    }

    list.addEventListener("click", function (event) {
        if (event.target.closest(".movie-review-edit")) {
            const review = readPersonalReview(getUser(), movieId);
            if (review) {
                loadEditor(review);
                editor.elements.comment.focus({ preventScroll: true });
                editor.scrollIntoView({ block: "start" });
            }
            return;
        }
        const button = event.target.closest(".movie-review-like");
        if (!button) {
            return;
        }
        const reviewId = button.dataset.reviewId;
        const hadFocus = button === document.activeElement;
        if (likedReviewIds.has(reviewId)) {
            likedReviewIds.delete(reviewId);
        } else {
            likedReviewIds.add(reviewId);
        }
        try {
            localStorage.setItem(reviewLikesKey, JSON.stringify([...likedReviewIds]));
        } catch (error) {
            console.warn("관람평 좋아요를 저장하지 못했습니다.", error);
        }
        renderReviews();
        if (hadFocus) {
            list.querySelector(`[data-review-id="${CSS.escape(reviewId)}"]`)?.focus({ preventScroll: true });
        }
    });

    sortSelect.addEventListener("change", renderReviews);
    hideSpoilers.addEventListener("change", renderReviews);

    for (const button of filterButtons) {
        button.addEventListener("click", function () {
            if (button.getAttribute("aria-pressed") === "true") {
                return;
            }
            followingOnly = button.dataset.scope === "following";
            for (const filterButton of filterButtons) {
                filterButton.setAttribute("aria-pressed", String(filterButton === button));
            }
            renderReviews();
        });
    }

    submit.disabled = true;
    fetchMovieJson("data/4_CINEON_history.json")
        .then(function (history) {
            reviews = history.reviews
                .filter(review => review.movie === movieId)
                .map(review => ({ ...review, daysAgo: daysAgo(review.date) }));
            renderReviews();
            loadEditor();
            submit.disabled = false;
            hideSpoilers.disabled = false;
            for (const button of filterButtons) {
                button.disabled = false;
            }
            window.addEventListener("storage", function (event) {
                const username = localStorage.getItem(authSessionKey);
                if (event.key === null || event.key === reviewLikesKey) {
                    likedReviewIds = readReviewLikes();
                }
                if (event.key === null || event.key === reviewLikesKey || event.key === authSessionKey ||
                    (username && (event.key === personalReviewStorageKey(username, movieId) ||
                        followProfiles.some(profile => event.key === followProfileStorageKey(username, profile.id))))) {
                    renderReviews();
                }
                if (event.key === null || event.key === authSessionKey ||
                    (username && event.key === personalReviewStorageKey(username, movieId))) {
                    loadEditor();
                }
            });
            window.addEventListener("pageshow", function (event) {
                if (event.persisted) {
                    likedReviewIds = readReviewLikes();
                    renderReviews();
                    loadEditor();
                }
            });
            menuLogout.addEventListener("click", function () {
                loadEditor();
                renderReviews();
            });
        })
        .catch(function (error) {
            message.textContent = "관람평을 불러오지 못했습니다.";
            console.error("관람평 로드 오류:", error);
        });
}

function renderMoviePeople(selector, names, label) {
    const people = movieMain.querySelector(selector);
    names.forEach(function (name, index) {
        const link = document.createElement("a");
        link.href = "#";
        link.className = "person-name";
        link.title = label;
        link.textContent = name;
        if (index > 0) {
            people.append(", ");
        }
        people.append(link);
    });
}

function renderMovieMedia(info) {
    const clips = movieMain.querySelector(".trailer-list");
    const clipTemplate = movieMain.querySelector(".movie-clip-template");
    for (const clip of info.clips) {
        const card = clipTemplate.content.cloneNode(true);
        card.querySelector("a").href = clip.url;
        const image = card.querySelector("img");
        image.src = clip.image;
        image.alt = clip.alt;
        card.querySelector("figcaption").textContent = clip.title;
        clips.append(card);
    }

    const gallery = movieMain.querySelector(".stillcut-grid");
    const stillcutTemplate = movieMain.querySelector(".movie-stillcut-template");
    for (const items of info.gallery) {
        const column = document.createElement("div");
        column.className = "stillcut-column";
        for (const item of items) {
            const card = stillcutTemplate.content.cloneNode(true);
            card.querySelector("a").href = item.image;
            const image = card.querySelector("img");
            image.src = item.image;
            image.alt = item.alt;
            column.append(card);
        }
        gallery.append(column);
    }
    movieMain.querySelector(".stillcut-count").textContent = "(" + gallery.querySelectorAll("img").length + ")";
}

function renderMovieDetail(movie) {
    const info = movie.detailInfo;
    document.title = movie.title + " | CINE:ON";

    const poster = movieMain.querySelector(".movie-poster img");
    poster.src = movie.poster;
    poster.alt = info.posterAlt;
    poster.title = movie.title + " 포스터";

    const grade = movieMain.querySelector(".movie-grade");
    grade.src = info.ageIcon;
    grade.alt = info.ageLabel;
    const ageLabel = movieMain.querySelector(".meta-grade");
    ageLabel.textContent = info.ageLabel;
    ageLabel.classList.toggle("meta-grade-adult", movie.age === "19");

    movieMain.querySelector(".movie-title-text").textContent = movie.title;
    movieMain.querySelector(".movie-release").textContent = movie.release.replaceAll("-", ".") + " 개봉";
    movieMain.querySelector(".movie-runtime").textContent = movie.runtime + "분";
    movieMain.querySelector(".movie-audience-summary").textContent = info.audienceSummary;
    movieMain.querySelector(".movie-genres").textContent = [...movie.genres, info.country].join(" / ");
    movieMain.querySelector(".movie-rating-value").textContent = movie.rating.toFixed(1);
    movieMain.querySelector(".movie-booking-rate").textContent = info.bookingRate;
    movieMain.querySelector(".movie-audience-total").textContent = info.audienceTotal;
    movieMain.querySelector(".detail-like-count").textContent = likeText(movie.likes);
    renderMoviePeople(".movie-director", [info.director], "감독 정보 보기");
    renderMoviePeople(".movie-cast", info.cast, "출연진 정보 보기");

    const story = movieMain.querySelector(".movie-description");
    info.story.forEach(function (line, index) {
        if (index > 0) {
            story.append(document.createElement("br"));
        }
        if (typeof line === "string") {
            story.append(line);
        } else {
            const emphasis = document.createElement("strong");
            emphasis.textContent = line.text;
            story.append(emphasis);
        }
    });
    if (info.clipCountVisible) {
        movieMain.querySelector(".movie-clip-count").textContent = " (" + info.clips.length + ")";
    }
    renderMovieMedia(info);

    movieMain.querySelector(".movie-review-write").href =
        "4_CINEON_myreview.html?movie=" + encodeURIComponent(movie.id) + "&edit=1";
    movieMain.querySelector(".share-button").addEventListener("click", function () {
        window.prompt("아래 주소를 복사해서 공유해 보세요.", window.location.href);
    });
    movieMain.querySelector(".sidebar-booking").addEventListener("click", function () {
        localStorage.setItem("cineon_selectedMovie", movie.id);
    });
}

const movieLoadStatus = movieMain.querySelector(".movie-load-status");

function showMovieLoadError(message) {
    movieLoadStatus.textContent = message;
    movieMain.querySelector(".movie-load-error").hidden = false;
}

fetchMovieJson("data/4_CINEON_data.json")
    .then(function (data) {
        const movie = data.movies.find(item => item.id === movieId && item.detailInfo);
        if (!movie) {
            showMovieLoadError("해당 영화의 상세 정보를 찾을 수 없습니다.");
            return;
        }

        renderMovieDetail(movie);
        movieMain.querySelector(".movie-layout").hidden = false;
        movieLoadStatus.hidden = true;
        setupMovieTabs();
        setupMovieEvents(data.events?.[movie.id]);
        setupMovieLike();
        setupMovieMediaViewer();
        setupMovieReviews();
        if (movie.detailInfo.seriesTitle) {
            setupMovieSeries(movie.detailInfo.seriesTitle, data.series);
        }
        if (window.location.hash) {
            document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
        }
    })
    .catch(function (error) {
        movieMain.querySelector(".movie-layout").hidden = true;
        movieLoadStatus.hidden = false;
        showMovieLoadError("영화 정보를 불러오지 못했습니다.");
        console.error("영화 상세 로드 오류:", error);
    });
