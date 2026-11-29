const mypageContent = document.querySelector(".mypage-content");
const profileView = mypageContent.querySelector(".mypage-profile-view");
const serviceView = mypageContent.querySelector(".mypage-service-view");
const serviceTitle = document.getElementById("mypage-service-title");
const mypageLinks = Array.from(document.querySelectorAll(".mypage-menu a"));
const mypageTabBar = document.querySelector(".mypage-tabs");
const mypageTabs = Array.from(mypageTabBar.querySelectorAll("[role=tab]"));
const ratingsSection = document.querySelector(".mypage-ratings");
const ratingsHeading = document.getElementById("mypage-ratings-title");
const ratingsLink = document.querySelector(".mypage-rating-stat a");
const heartsHeading = document.getElementById("mypage-activity-wishes-title");
const heartsLink = document.querySelector(".mypage-heart-stat a");
const mypageLogo = document.querySelector(".logo");
const followView = document.querySelector(".mypage-follow-view");
const followTabs = document.querySelectorAll(".mypage-follow-tabs a");
const followList = document.querySelector(".mypage-follow-list");
const followEmpty = document.querySelector(".mypage-follow-empty");
const publicProfile = document.querySelector(".mypage-public-profile");
const publicName = document.getElementById("mypage-public-name");
const publicReviews = publicProfile.querySelector(".mypage-public-reviews");
const publicMessage = publicProfile.querySelector(".mypage-public-message");
const publicBack = publicProfile.querySelector(".mypage-follow-back");
let publicReviewsLoaded = false;
const followingCounts = document.querySelectorAll(".mypage-following-count");
const followUsername = localStorage.getItem(authSessionKey);
const followerProfiles = followUsername === "hamada" && !isDemoAccountWithdrawn(followUsername)
    ? followProfiles.filter(profile => profile.id !== officialAccountId)
    : [];

for (const count of document.querySelectorAll(".mypage-follower-count")) {
    count.textContent = followerProfiles.length;
}

function updateFollowing(followed) {
    for (const count of followingCounts) {
        count.textContent = followed.size;
    }
    for (const button of mypageContent.querySelectorAll(".mypage-follow-button")) {
        const profile = followProfiles.find(item => item.id === button.dataset.profileId);
        const isFollowing = followed.has(profile.id);
        button.textContent = isFollowing ? "팔로잉" : "팔로우";
        button.setAttribute("aria-label", profile.name + (isFollowing ? " 팔로우 취소" : " 팔로우"));
        button.classList.toggle("is-following", isFollowing);
    }
}

function renderFollowList(profiles) {
    followList.replaceChildren();
    for (const profile of profiles) {
        const row = document.createElement("li");
        const avatar = document.createElement(profile.avatar ? "img" : "span");
        avatar.className = "mypage-follow-avatar";
        if (profile.avatar) {
            avatar.src = profile.avatar;
            avatar.alt = "";
        } else {
            avatar.textContent = "C";
            avatar.setAttribute("aria-hidden", "true");
        }
        const account = document.createElement("div");
        account.className = "mypage-follow-account";
        const name = document.createElement("strong");
        name.textContent = profile.name;
        account.appendChild(name);
        if (profile.description) {
            const description = document.createElement("span");
            description.textContent = profile.description;
            account.appendChild(description);
        }
        const button = document.createElement("button");
        button.className = "mypage-follow-button";
        button.type = "button";
        button.dataset.profileId = profile.id;
        if (profile.id === "capybara") {
            const link = document.createElement("a");
            link.href = "#profile-capybara";
            link.className = "mypage-follow-profile-link";
            link.append(avatar, account);
            row.append(link, button);
        } else {
            row.append(avatar, account, button);
        }
        followList.appendChild(row);
    }
}

mypageContent.addEventListener("click", function (event) {
    const button = event.target.closest(".mypage-follow-button");
    if (!button || !followUsername) {
        return;
    }
    const profileId = button.dataset.profileId;
    const followed = readFollowedProfileIds(followUsername);
    localStorage.setItem(followProfileStorageKey(followUsername, profileId), String(!followed.has(profileId)));
    updateFollowing(readFollowedProfileIds(followUsername));
});

function renderPublicProfile() {
    if (publicReviewsLoaded) {
        return;
    }
    publicReviewsLoaded = true;
    publicMessage.textContent = "프로필을 불러오는 중이에요.";
    const history = fetch("data/4_CINEON_history.json").then(function (response) {
        if (!response.ok) {
            throw new Error("HTTP " + response.status);
        }
        return response.json();
    });
    Promise.all([mypageCatalog, history]).then(function ([data, history]) {
        const profile = data.publicProfiles.capybara;
        const movies = profile.watched.map(id => findById(data.movies, id)).filter(Boolean);
        renderGenreBars(movies, publicProfile.querySelector(".mypage-public-genres"));
        const publicTags = publicProfile.querySelector(".mypage-public-tags");
        const watched = publicProfile.querySelector(".mypage-public-history");
        const watchedCount = publicProfile.querySelector(".mypage-public-history-count");
        function showWatched(selectedTag) {
            const visible = selectedTag ? movies.filter(movie => movie.tags?.includes(selectedTag)) : movies;
            watchedCount.textContent = visible.length;
            watched.replaceChildren(...visible.map(movie => makeMovieTile(movie, movie.detail || "#")));
        }
        renderTagButtons(movies, publicTags, watched.id, function (button) {
            const selected = button.getAttribute("aria-pressed") !== "true";
            for (const tag of publicTags.querySelectorAll("button")) {
                tag.setAttribute("aria-pressed", String(selected && tag === button));
            }
            showWatched(selected ? button.textContent : "");
        });
        showWatched("");
        layoutTags(publicTags);
        const wishes = profile.wishes.map(id => findById(data.movies, id)).filter(Boolean);
        publicProfile.querySelector(".mypage-public-wish-count").textContent = wishes.length;
        publicProfile.querySelector(".mypage-public-wishes-empty").hidden = wishes.length > 0;
        publicProfile.querySelector(".mypage-public-wishes").replaceChildren(
            ...wishes.map(movie => makeMovieTile(movie, movie.detail || "#"))
        );
        for (const relation of ["followers", "following"]) {
            const accounts = profile[relation].map(id => findById(followProfiles, id)).filter(Boolean);
            publicProfile.querySelector('[data-public-count="' + relation + '"]').textContent = accounts.length;
            const list = publicProfile.querySelector(".mypage-public-" + relation);
            for (const account of accounts) {
                const row = document.createElement("li");
                const avatar = document.createElement(account.avatar ? "img" : "span");
                avatar.className = "mypage-follow-avatar";
                if (account.avatar) {
                    avatar.src = account.avatar;
                    avatar.alt = "";
                } else {
                    avatar.textContent = "C";
                    avatar.setAttribute("aria-hidden", "true");
                }
                const name = document.createElement("strong");
                name.textContent = account.name;
                row.append(avatar, name);
                list.appendChild(row);
            }
        }
        for (const review of history.reviews) {
            if (review.authorId !== "capybara") {
                continue;
            }
            const movie = findById(data.movies, review.movie);
            if (!movie) {
                continue;
            }
            const row = document.createElement("li");
            row.appendChild(makeReviewCard({
                title: movie.title,
                detail: movieReviewHref(movie.id),
                review: {
                    dateLabel: new Date(review.date + "T00:00:00").toLocaleDateString("ko-KR"),
                    rating: review.rating,
                    text: review.spoiler ? "스포일러가 포함된 관람평이에요." : review.text,
                    likes: review.likes
                }
            }, true));
            publicReviews.appendChild(row);
        }
        publicProfile.querySelector(".mypage-public-reviews-empty").hidden = publicReviews.children.length > 0;
        publicProfile.querySelector(".mypage-public-review-count").textContent = publicReviews.children.length;
        publicMessage.textContent = "";
    }).catch(function () {
        publicReviewsLoaded = false;
        publicMessage.textContent = "프로필을 불러오지 못했어요.";
    });
}

new ResizeObserver(function () {
    const { right } = mypageLogo.getBoundingClientRect();
    const { left } = document.body.getBoundingClientRect();
    document.body.style.setProperty("--mypage-logo-edge", right - left + "px");
}).observe(mypageLogo);

function mypageRouteHash(hash) {
    return hash.startsWith("#watched/") ? "#watched" : hash;
}

function renderMypageRoute() {
    const hash = mypageRouteHash(window.location.hash);
    const calendarReviewMonth = hash.match(/^#calendar-reviews-(\d{4})-(0[1-9]|1[0-2])$/);
    const showCalendarReviews = Boolean(calendarReviewMonth);
    const showFollowers = hash === "#followers";
    const showFollowing = hash === "#following";
    const showFollow = showFollowers || showFollowing;
    const publicRoute = hash.match(/^#profile-capybara(?:-(activity|followers|following))?$/);
    const showPublicProfile = Boolean(publicRoute);
    if (showFollow) {
        publicBack.href = hash;
    }
    const enteringFollow = showFollow && followView.hidden;
    const showHearts = hash === "#hearts";
    const tabHash = showHearts ? "#activity" : hash;
    const activeLink = mypageLinks.find(function (link) {
        return link.hash === hash;
    });
    const requestedTab = mypageTabs.find(function (tab) {
        return "#" + tab.dataset.view === tabHash;
    });
    const activeTab = requestedTab || mypageTabs[0];
    const showService = Boolean(activeLink && !requestedTab);
    const showRatings = hash === "#ratings";

    for (const link of mypageLinks) {
        if (link === activeLink) {
            link.setAttribute("aria-current", "location");
        } else {
            link.removeAttribute("aria-current");
        }
    }

    profileView.hidden = showService || showFollow || showCalendarReviews || showPublicProfile;
    publicProfile.hidden = !showPublicProfile;
    followView.hidden = !showFollow;
    calendarReviewView.hidden = !showCalendarReviews;
    const followed = followUsername ? readFollowedProfileIds(followUsername) : new Set();
    if (showFollow) {
        const profiles = showFollowers ? followerProfiles : followProfiles.filter(profile => followed.has(profile.id));
        followList.setAttribute("aria-label", showFollowers ? "팔로워 계정" : "팔로잉 계정");
        renderFollowList(profiles);
        followList.hidden = profiles.length === 0;
    } else {
        followList.hidden = true;
    }
    updateFollowing(followed);
    followEmpty.hidden = !showFollow || !followList.hidden;
    followEmpty.textContent = showFollowers ? "아직 팔로워가 없어요." : "아직 팔로잉하는 계정이 없어요.";
    for (const tab of followTabs) {
        if (tab.hash === hash) {
            tab.setAttribute("aria-current", "location");
        } else {
            tab.removeAttribute("aria-current");
        }
    }
    serviceView.hidden = !showService;
    ratingsSection.hidden = !showRatings;
    mypageTabBar.hidden = showRatings;
    for (const [link, current] of [[ratingsLink, showRatings], [heartsLink, showHearts]]) {
        if (current) {
            link.setAttribute("aria-current", "location");
        } else {
            link.removeAttribute("aria-current");
        }
    }
    if (showService) {
        serviceTitle.textContent = activeLink.textContent;
    }

    for (const tab of mypageTabs) {
        const selected = tab === activeTab;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
        document.getElementById(tab.getAttribute("aria-controls")).hidden = !selected || showRatings;
    }
    if (showPublicProfile) {
        const view = publicRoute[1] || "home";
        for (const panel of publicProfile.querySelectorAll("[data-public-view]")) {
            panel.hidden = panel.dataset.publicView !== view;
        }
        for (const link of publicProfile.querySelectorAll(".mypage-public-tabs a, .mypage-followers a")) {
            if (link.hash === hash) {
                link.setAttribute("aria-current", "page");
            } else {
                link.removeAttribute("aria-current");
            }
        }
        renderPublicProfile();
        publicName.focus({ preventScroll: true });
        window.scrollTo({ top: 0 });
    } else if (showCalendarReviews) {
        month = new Date(calendarReviewMonth[1] + "-" + calendarReviewMonth[2] + "-01T00:00:00");
        renderCalendar();
        calendarReviewTitle.focus({ preventScroll: true });
        window.scrollTo({ top: 0 });
    } else if (enteringFollow) {
        followView.querySelector("[aria-current]").focus({ preventScroll: true });
        window.scrollTo({ top: 0 });
    } else if (showRatings || showHearts) {
        const heading = showRatings ? ratingsHeading : heartsHeading;
        heading.focus({ preventScroll: true });
        heading.scrollIntoView();
    } else {
        window.scrollTo({ top: 0 });
    }
    requestAnimationFrame(layoutProfileTags);
}

for (const tab of mypageTabs) {
    tab.addEventListener("click", function () {
        window.location.hash = tab.dataset.view;
    });
}

mypageTabBar.addEventListener("keydown", function (event) {
    const index = mypageTabs.indexOf(event.target);
    let next;
    switch (event.key) {
        case "ArrowLeft":
            next = (index - 1 + mypageTabs.length) % mypageTabs.length;
            break;
        case "ArrowRight":
            next = (index + 1) % mypageTabs.length;
            break;
        case "Home":
            next = 0;
            break;
        case "End":
            next = mypageTabs.length - 1;
            break;
        default:
            return;
    }
    event.preventDefault();
    mypageTabs[next].focus();
    mypageTabs[next].click();
});

window.addEventListener("hashchange", renderMypageRoute);

const genreList = document.querySelector(".mypage-genres");
const posterList = document.querySelector(".mypage-posters");
const posterMoreItem = document.querySelector(".mypage-posters-more-item");
const posterMoreButton = document.querySelector(".mypage-posters-more");
const posterMorePreview = posterMoreButton.querySelector("img");
const posterMoreCount = posterMoreButton.querySelector("span");
const historySummary = document.querySelector(".mypage-history-summary");
const historyCount = historySummary.querySelector(".mypage-history-count");
const historyFilter = historySummary.querySelector(".mypage-history-filter");
const tagList = document.querySelector(".mypage-tags");
const tagStatus = document.querySelector(".mypage-tag-status");
const filterTooltip = "이 태그의 관람 영화 보기";
const resetTooltip = "전체 관람 내역 보기";
const activityRatings = document.querySelector(".mypage-activity-ratings");
const activityRatingCount = document.querySelector(".mypage-activity-rating-count");
const activityRatingsEmpty = document.querySelector(".mypage-activity-ratings-empty");
const wishList = document.querySelector(".mypage-activity-wishes");
const wishCount = document.querySelector(".mypage-wish-count");
const heartCount = document.querySelector(".mypage-heart-count");
const wishesEmpty = document.querySelector(".mypage-wishes-empty");
const ratingsList = ratingsSection.querySelector(".mypage-ratings-list");
const ratingsEmpty = ratingsSection.querySelector(".mypage-ratings-empty");
const ratingCount = document.querySelector(".mypage-rating-count");
const monthLabel = document.querySelector(".mypage-month");
const calendarDays = document.querySelector(".mypage-calendar-days");
const calendarReviewView = document.querySelector(".mypage-calendar-review-view");
const calendarReviewTitle = document.getElementById("mypage-calendar-reviews-title");
const calendarMonthEmpty = calendarReviewView.querySelector(".mypage-calendar-month-empty");
const calendarReviewGroups = document.querySelector(".mypage-calendar-review-groups");
const calendarMoviesByDate = new Map();
let month = new Date();
let historyMovies = [];
let wishMovies;
let visiblePosterRows = 1;

const shareStatus = document.querySelector(".mypage-share-status");
const shareProfile = document.querySelector(".mypage-share-profile");
shareProfile.addEventListener("click", async function () {
    const nickname = document.querySelector(".mypage-nickname").textContent;
    const totalMinutes = historyMovies.reduce((sum, movie) => sum + movie.minutes, 0);
    const duration = Math.floor(totalMinutes / 60) + "시간 " + totalMinutes % 60 + "분";
    const profileText = [
        "CINE:ON | " + nickname,
        "예시 관람 기록",
        "관람한 영화 " + historyMovies.length + "편",
        "감상 시간 " + duration
    ].join("\n");
    shareStatus.textContent = "";
    try {
        if (navigator.share) {
            await navigator.share({ text: profileText });
            return;
        }
        await navigator.clipboard.writeText(profileText);
        shareStatus.textContent = "프로필 요약을 복사했어요.";
    } catch (error) {
        if (error.name !== "AbortError") {
            shareStatus.textContent = "프로필 요약을 공유할 수 없어요.";
        }
    }
});


function makeMovieTile(movie, href, rating) {
    const row = document.createElement("li");
    const content = document.createElement(href ? "a" : "div");
    const image = document.createElement("img");
    image.className = "mypage-tile-poster";
    image.src = movie.poster;
    image.alt = movie.title + " 포스터";
    image.loading = "lazy";
    if (href) {
        content.href = href;
        content.title = movie.title + (rating ? " 내 평가 보기" : " 영화 상세 보기");
        image.setAttribute("aria-hidden", "true");
    }

    const title = document.createElement("strong");
    title.textContent = movie.title;
    content.append(image, title);
    if (rating) {
        const score = document.createElement("span");
        score.className = "mypage-activity-score";
        score.textContent = rating.toFixed(1);
        score.setAttribute("aria-label", "별점 " + rating + "점");
        content.appendChild(score);
    }

    row.appendChild(content);
    return row;
}

function getValidPersonalReview(username, movieId) {
    if (!username) {
        return null;
    }
    try {
        const review = readPersonalReview(username, movieId);
        const rating = review?.rating;
        return Number.isInteger(rating * 2) && Number.isFinite(rating) &&
            rating >= 0.5 && rating <= 5 ? review : null;
    } catch {
        return null;
    }
}

function renderRatings() {
    const username = localStorage.getItem(authSessionKey);
    const ratings = [];
    const reviewedMovieIds = new Set();
    for (const movie of username ? historyMovies : []) {
        if (reviewedMovieIds.has(movie.id)) {
            continue;
        }
        reviewedMovieIds.add(movie.id);
        const review = getValidPersonalReview(username, movie.id);
        if (review) {
            ratings.push({ movie, review });
        }
    }

    ratings.sort(function (first, second) {
        return (second.review.updatedAt || "").localeCompare(first.review.updatedAt || "");
    });
    ratingCount.textContent = ratings.length;
    activityRatingCount.textContent = ratings.length;
    activityRatingsEmpty.hidden = ratings.length > 0;
    activityRatings.replaceChildren(...ratings.map(function ({ movie, review }) {
        const date = new Date(review.createdAt || review.updatedAt);
        const reviewDate = Number.isFinite(date.getTime()) ? date : new Date(sampleReviewDate);
        let likes = 0;
        try {
            const liked = JSON.parse(localStorage.getItem("cineon:review-likes:" + movie.id));
            likes = Number(Array.isArray(liked) && liked.includes("own:" + username));
        } catch {
        }
        const row = document.createElement("li");
        row.appendChild(makeReviewCard({
            title: movie.title,
            detail: movieReviewHref(movie.id),
            review: {
                dateLabel: reviewDate.toLocaleDateString("ko-KR"),
                rating: review.rating,
                text: review.comment?.trim() || "별점만 남겼어요.",
                likes
            }
        }, true));
        return row;
    }));
    ratingsEmpty.hidden = ratings.length > 0;
    ratingsList.replaceChildren();

    for (const { movie, review } of ratings) {
        const row = document.createElement("li");
        const link = document.createElement("a");
        const poster = document.createElement("img");
        const content = document.createElement("div");
        const title = document.createElement("h3");
        const score = document.createElement("p");
        const stars = document.createElement("span");
        const comment = document.createElement("p");

        link.href = movieReviewHref(movie.id);
        title.id = "mypage-rating-" + movie.id;
        title.textContent = movie.title;
        link.setAttribute("aria-labelledby", title.id);
        poster.src = movie.poster;
        poster.alt = movie.title + " 포스터";
        poster.loading = "lazy";
        score.className = "mypage-rating-score";
        stars.className = "rating-stars";
        stars.setAttribute("aria-hidden", "true");
        stars.style.setProperty("--rating-fill", review.rating * 20 + "%");
        score.append(stars, " " + review.rating + " / 5");
        comment.className = "mypage-rating-comment";
        comment.textContent = review.comment || "작성한 관람평이 없어요.";
        content.append(title, score, comment);
        link.append(poster, content);
        row.appendChild(link);
        ratingsList.appendChild(row);
    }
}

function renderWishes() {
    const movies = (wishMovies || historyMovies).filter(movie => isMovieWished(movie.poster));
    wishCount.textContent = movies.length;
    heartCount.textContent = movies.length;
    wishesEmpty.hidden = movies.length > 0;
    wishList.replaceChildren(...movies.map(function (movie) {
        return makeMovieTile(movie, movie.detail || "#");
    }));
}

function makeHistoryPoster(movie, index) {
    const href = movie.reservationId ? "#watched/" + encodeURIComponent(movie.reservationId) : "#watched";
    const row = makeMovieTile(movie, href);
    const link = row.querySelector("a");
    const image = row.querySelector(".mypage-tile-poster");
    link.title = movie.reservationId ? "예매 상세 보기" : "관람 내역 보기";
    image.title = link.title;
    const ticket = movie.ticket;
    if (!ticket) {
        return row;
    }

    const title = row.querySelector("strong");
    title.id = "mypage-history-film-" + index;
    link.setAttribute("aria-labelledby", title.id);
    const frame = document.createElement("figure");
    frame.className = "mypage-history-poster";
    const overlay = document.createElement("figcaption");
    overlay.className = "mypage-ticket-overlay";
    overlay.id = "mypage-ticket-" + index;
    link.setAttribute("aria-describedby", overlay.id);

    const start = Date.parse(movie.date + "T" + ticket.start + ":00Z");
    const end = new Date(start + movie.minutes * 60000).toISOString().slice(11, 16);
    const details = [
        ["mypage-ticket-title", movie.title],
        ["", movie.date.replaceAll("-", ".")],
        ["", ticket.start + "–" + end],
        ["", ticket.auditorium + " | " + ticket.seats.join(", ")]
    ];
    for (const [className, text] of details) {
        const line = document.createElement("p");
        line.className = className;
        line.textContent = text;
        overlay.appendChild(line);
    }

    const types = document.createElement("p");
    types.className = "mypage-ticket-types";
    const guestLabels = Object.entries(ticket.guests).map(function ([type, count]) {
        return type + " " + count;
    });
    for (const label of [...guestLabels, ticket.format]) {
        const badge = document.createElement("span");
        badge.className = "mypage-ticket-type";
        badge.textContent = label;
        types.appendChild(badge);
    }
    overlay.appendChild(types);

    image.replaceWith(frame);
    frame.append(image, overlay);
    return row;
}

function renderPosters(tag) {
    const movies = tag ? historyMovies.filter(function (movie) {
        return (movie.tags || []).includes(tag);
    }) : historyMovies;
    visiblePosterRows = 1;
    posterList.replaceChildren(...movies.map(makeHistoryPoster), posterMoreItem);
    historyFilter.textContent = tag ? "#" + tag : "전체";
    historyFilter.classList.toggle("is-filtered", Boolean(tag));
    historyCount.textContent = movies.length + "편";
    tagStatus.textContent = (tag || "전체") + " · " + movies.length + "편";
    updatePosterRows();
}

function setHistoryTag(button) {
    const pressed = tagList.querySelector('[aria-pressed="true"]');
    if (pressed) {
        pressed.setAttribute("aria-pressed", "false");
        pressed.title = filterTooltip;
    }
    if (button) {
        button.setAttribute("aria-pressed", "true");
        button.title = resetTooltip;
    }
    renderPosters(button?.textContent);
}

function updatePosterRows() {
    if (!posterList.clientWidth) {
        return;
    }
    const columns = getComputedStyle(posterList).gridTemplateColumns.split(" ").length;
    const posters = Array.from(posterList.children).slice(0, -1);
    const slots = columns * visiblePosterRows;
    const hasMore = posters.length > slots;
    const limit = hasMore ? slots - 1 : slots;
    for (const [index, poster] of posters.entries()) {
        poster.hidden = index >= limit;
    }
    posterMoreItem.hidden = !hasMore;
    if (hasMore) {
        const remaining = posters.length - limit;
        const preview = posters[limit].querySelector("img").getAttribute("src");
        if (posterMorePreview.getAttribute("src") !== preview) {
            posterMorePreview.src = preview;
        }
        posterMoreCount.textContent = "+" + remaining;
        posterMoreButton.setAttribute("aria-label", "영화 " + remaining + "편 더 보기");
    }
}

posterMoreButton.addEventListener("click", function () {
    const firstHidden = posterList.querySelector("li[hidden]");
    const showKeyboardFocus = posterMoreButton.matches(":focus-visible");
    visiblePosterRows++;
    updatePosterRows();
    const visibleCount = posterList.querySelectorAll("li:not([hidden], .mypage-posters-more-item)").length;
    tagStatus.textContent = "영화 " + visibleCount + "편 표시";
    if (firstHidden && showKeyboardFocus) {
        const next = firstHidden.querySelector("a") || firstHidden;
        if (next === firstHidden) {
            next.tabIndex = -1;
        }
        next.focus();
    }
});

new ResizeObserver(updatePosterRows).observe(posterList);

function layoutTags(list = tagList) {
    const width = list.clientWidth;
    const items = Array.from(list.children);
    if (!width || !items.length) {
        return;
    }
    list.classList.remove("is-positioned");

    const sizes = items.map(function (item) {
        const button = item.firstElementChild.getBoundingClientRect();
        return { width: Math.ceil(button.width), height: Math.ceil(button.height) };
    });
    const positions = [];
    for (const [index, size] of sizes.entries()) {
        const position = findTagPosition(size, width, positions, index);
        if (!position) {
            return;
        }
        positions.push(position);
    }

    const left = Math.min(...positions.map(position => position.left));
    const right = Math.max(...positions.map(position => position.left + position.width));
    const top = Math.min(...positions.map(position => position.top));
    const bottom = Math.max(...positions.map(position => position.top + position.height));
    positions.forEach(function (position, index) {
        const item = items[index];
        item.style.setProperty("--tag-left", position.left + (width - left - right) / 2 + "px");
        item.style.setProperty("--tag-top", position.top - top + 4 + "px");
        item.style.setProperty("--tag-width", position.width + "px");
    });
    list.style.setProperty("--tag-cloud-height", bottom - top + 8 + "px");
    list.classList.add("is-positioned");
}

function findTagPosition(size, width, positions, index) {
    const gap = 4;
    for (let step = 0; step < 360; step++) {
        const angle = step * 0.2 + index * 2.4 + 0.45;
        const radius = step * 0.65;
        const left = (width - size.width) / 2 + Math.cos(angle) * radius * 1.25;
        const top = Math.sin(angle) * radius - size.height / 2;
        if (left < 0 || left + size.width > width) {
            continue;
        }
        const overlaps = positions.some(function (position) {
            return left < position.left + position.width + gap &&
                left + size.width + gap > position.left &&
                top < position.top + position.height + gap &&
                top + size.height + gap > position.top;
        });
        if (!overlaps) {
            return { left, top, width: size.width, height: size.height };
        }
    }
    return null;
}

function layoutProfileTags() {
    layoutTags();
    layoutTags(publicProfile.querySelector(".mypage-public-tags"));
}

window.addEventListener("resize", layoutProfileTags);

function renderTagButtons(movies, target, historyId, onSelect) {
    const displayedTags = countMovieLabels(movies, "tags")
        .filter(function ([, count]) {
            return count >= 2;
        })
        .slice(0, 6);

    target.replaceChildren();
    for (const [tag, count] of displayedTags) {
        const item = document.createElement("li");
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = tag;
        button.title = filterTooltip;
        button.setAttribute("aria-controls", historyId);
        button.setAttribute("aria-pressed", "false");
        button.style.setProperty("--tag-size", Math.min(16 + (count - 2) * 8, 32) + "px");
        button.style.setProperty("--tag-weight", Math.min(400 + (count - 2) * 300, 800));
        button.addEventListener("click", function () {
            onSelect(button);
        });
        item.appendChild(button);
        target.appendChild(item);
    }
    target.closest(".mypage-tags-card").hidden = displayedTags.length === 0;
}

function renderTags() {
    renderTagButtons(historyMovies, tagList, posterList.id, function (button) {
        setHistoryTag(button.getAttribute("aria-pressed") === "true" ? null : button);
    });
    layoutTags();
    document.fonts.ready.then(layoutProfileTags);
}

function countMovieLabels(movies, key) {
    const counts = new Map();
    for (const movie of movies) {
        for (const label of new Set(movie[key] || [])) {
            counts.set(label, (counts.get(label) || 0) + 1);
        }
    }
    return Array.from(counts).sort(function (first, second) {
        return second[1] - first[1] || first[0].localeCompare(second[0], "ko");
    });
}

function renderGenreBars(movies, target) {
    const displayedGenres = countMovieLabels(movies, "genres").slice(0, 5);
    const maxCount = displayedGenres[0]?.[1] || 1;
    for (const [genre, count] of displayedGenres) {
        const item = document.createElement("li");
        const name = document.createElement("strong");
        const detail = document.createElement("span");
        const plot = document.createElement("div");
        const bar = document.createElement("span");
        name.textContent = genre;
        detail.textContent = count + "편";
        detail.className = "mypage-genre-count";
        item.title = genre + " " + detail.textContent;
        plot.className = "mypage-genre-plot";
        bar.className = "mypage-genre-bar";
        bar.style.setProperty("--genre-share", count / maxCount);
        bar.setAttribute("aria-hidden", "true");
        plot.appendChild(bar);
        item.append(name, plot, detail);
        target.appendChild(item);
    }
}

function renderHistory() {
    renderGenreBars(historyMovies, genreList);
    renderPosters();
    renderTags();
}

function makeCalendarReview(movie, review) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.className = "mypage-calendar-review-link";
    link.href = movieReviewHref(movie.id);
    const film = document.createElement("div");
    film.className = "mypage-calendar-review-film";
    const poster = document.createElement("img");
    poster.src = movie.poster;
    poster.alt = movie.title + " 포스터";
    const details = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = movie.title;
    const meta = document.createElement("span");
    meta.className = "mypage-calendar-review-meta";
    meta.textContent = movie.release ? "영화 · " + movie.release.slice(0, 4) : "영화";
    details.append(title, meta);
    if (review) {
        const score = document.createElement("span");
        score.className = "mypage-activity-score";
        score.textContent = review.rating.toFixed(1);
        score.setAttribute("aria-label", "별점 " + review.rating + "점");
        details.appendChild(score);
    }
    film.append(poster, details);
    link.appendChild(film);
    item.appendChild(link);
    if (review?.comment?.trim()) {
        const comment = document.createElement("p");
        comment.className = "mypage-calendar-review-comment";
        comment.textContent = review.comment;
        link.appendChild(comment);
    } else if (!review) {
        const empty = document.createElement("p");
        empty.className = "mypage-calendar-review-empty";
        empty.textContent = "아직 남긴 평가가 없어요.";
        item.appendChild(empty);
    }
    return item;
}

function renderCalendarReviews() {
    if (calendarReviewView.hidden) {
        return;
    }
    calendarReviewTitle.textContent = (month.getMonth() + 1) + "월 관람 기록";
    calendarReviewGroups.replaceChildren();
    calendarMonthEmpty.hidden = calendarMoviesByDate.size > 0;
    const username = localStorage.getItem(authSessionKey);
    const dates = [...calendarMoviesByDate.keys()].sort();
    for (const date of dates) {
        const movies = calendarMoviesByDate.get(date);
        const group = document.createElement("section");
        group.className = "mypage-calendar-day";
        const heading = document.createElement("h3");
        heading.id = "mypage-calendar-review-" + date;
        heading.textContent = new Date(date + "T00:00:00").toLocaleDateString("ko-KR", {
            month: "long",
            day: "numeric"
        });
        group.setAttribute("aria-labelledby", heading.id);
        const list = document.createElement("ul");
        list.className = "mypage-calendar-reviews";
        list.setAttribute("role", "list");
        list.append(...movies.map(movie => makeCalendarReview(movie, getValidPersonalReview(username, movie.id))));
        group.append(heading, list);
        calendarReviewGroups.appendChild(group);
    }
}

function makeCalendarPoster(date, movies) {
    const tile = document.createElement("button");
    const titles = movies.map(movie => movie.title).join(", ");
    tile.type = "button";
    tile.className = "mypage-calendar-day-poster";
    tile.title = date.replaceAll("-", ".") + " · " + titles;
    tile.setAttribute("aria-label", date + " 관람 영화 " + movies.length + "편, " + titles);
    tile.addEventListener("click", function () {
        window.location.hash = "calendar-reviews-" + date.slice(0, 7);
    });

    const stack = document.createElement("span");
    stack.className = "mypage-calendar-stack";
    stack.setAttribute("aria-hidden", "true");
    for (const movie of movies.slice(0, 3).reverse()) {
        const poster = document.createElement("img");
        poster.src = movie.poster;
        poster.alt = "";
        poster.loading = "lazy";
        stack.appendChild(poster);
    }
    if (movies.length > 1) {
        const badge = document.createElement("span");
        badge.className = "mypage-calendar-badge";
        badge.textContent = movies.length;
        stack.appendChild(badge);
    }
    tile.appendChild(stack);
    return tile;
}

function renderCalendar() {
    const year = month.getFullYear();
    const monthIndex = month.getMonth();
    const today = new Date();
    const todayInMonth = today.getFullYear() === year && today.getMonth() === monthIndex;
    const monthPrefix = year + "-" + String(monthIndex + 1).padStart(2, "0");
    const movies = historyMovies.filter(function (movie) {
        return movie.date.startsWith(monthPrefix + "-");
    });
    calendarMoviesByDate.clear();
    for (const movie of movies) {
        if (!calendarMoviesByDate.has(movie.date)) {
            calendarMoviesByDate.set(movie.date, []);
        }
        calendarMoviesByDate.get(movie.date).push(movie);
    }
    const firstDay = new Date(year, monthIndex, 1).getDay();
    const dayCount = new Date(year, monthIndex + 1, 0).getDate();
    monthLabel.textContent = year + ". " + (monthIndex + 1);
    calendarDays.replaceChildren();

    for (let blank = 0; blank < firstDay; blank++) {
        const cell = document.createElement("li");
        cell.setAttribute("aria-hidden", "true");
        calendarDays.appendChild(cell);
    }
    for (let day = 1; day <= dayCount; day++) {
        const cell = document.createElement("li");
        const date = monthPrefix + "-" + String(day).padStart(2, "0");
        const dayMovies = calendarMoviesByDate.get(date);
        const isToday = todayInMonth && day === today.getDate();
        if (dayMovies) {
            const tile = makeCalendarPoster(date, dayMovies);
            if (isToday) {
                tile.setAttribute("aria-current", "date");
            }
            cell.appendChild(tile);
        } else {
            cell.className = "mypage-calendar-day-number";
            cell.textContent = day;
            if (isToday) {
                cell.setAttribute("aria-current", "date");
            }
        }
        calendarDays.appendChild(cell);
    }
    renderCalendarReviews();
}

function changeMonth(offset) {
    month = new Date(month.getFullYear(), month.getMonth() + offset, 1);
    renderCalendar();
}

document.querySelector(".mypage-month-prev").addEventListener("click", function () {
    changeMonth(-1);
});
document.querySelector(".mypage-month-next").addEventListener("click", function () {
    changeMonth(1);
});

renderCalendar();
const mypageCatalog = fetch("data/4_CINEON_data.json").then(function (response) {
    if (!response.ok) {
        throw new Error("HTTP " + response.status);
    }
    return response.json();
});
renderMypageRoute();
mypageCatalog
    .then(function (data) {
        wishMovies = data.movies;
        renderWishes();
    })
    .catch(function (error) {
        console.warn("찜한 영화 목록을 불러오지 못했습니다.", error);
    });

loadWatched()
    .then(function (movies) {
        historyMovies = movies.sort(function (first, second) {
            return second.date.localeCompare(first.date);
        });
        renderHistory();
        renderCalendar();
        renderRatings();
        renderWishes();
        shareProfile.disabled = false;
    })
    .catch(function (error) {
        document.querySelector(".mypage-record-note").textContent = "관람 기록을 불러오지 못했습니다.";
        console.error("마이페이지 관람 기록 로드 오류:", error);
    });

window.addEventListener("pageshow", function (event) {
    if (event.persisted) {
        renderRatings();
        renderWishes();
        renderCalendarReviews();
    }
});

window.addEventListener("storage", function () {
    renderRatings();
    renderWishes();
    renderCalendarReviews();
});
