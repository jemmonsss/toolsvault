(function () {
    'use strict';

    var FAVORITES_KEY = 'toolsvault_favorites';

    function readFavorites() {
        try {
            var value = JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
            return Array.isArray(value) ? value.filter(function (item) { return typeof item === 'string'; }) : [];
        } catch (error) {
            return [];
        }
    }

    function saveFavorites(favorites) {
        try { localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites)); } catch (error) {}
    }

    function init() {
        var filterSection = document.getElementById('filter-section');
        var search = document.getElementById('tool-search');
        var favoritesFilter = document.getElementById('favorites-filter');
        var favoritesView = document.getElementById('favorites-view');
        var favoritesGrid = document.getElementById('favorites-grid');
        var clearButton = document.getElementById('clear-favorites');
        var noResults = document.getElementById('no-results');
        var count = document.getElementById('fav-count');
        var total = document.getElementById('fav-total');
        var cards = Array.prototype.slice.call(document.querySelectorAll('.category-section[data-category] .tools-grid .tool-card'));
        var selectedCategory = 'all';

        function matchesSearch(card, query) {
            if (!query) return true;
            var text = [card.getAttribute('data-title'), card.getAttribute('data-description'), card.getAttribute('data-tags')].join(' ');
            return text.toLowerCase().indexOf(query) !== -1;
        }

        function render() {
            var favorites = readFavorites();
            var query = search ? search.value.trim().toLowerCase() : '';
            var favoriteMode = selectedCategory === 'favorites';
            var visibleCount = 0;

            cards.forEach(function (card) {
                var categoryMatches = selectedCategory === 'all' || favoriteMode || card.getAttribute('data-category') === selectedCategory;
                var favoriteMatches = !favoriteMode || favorites.indexOf(card.getAttribute('data-fav')) !== -1;
                var visible = !favoriteMode && categoryMatches && matchesSearch(card, query);
                card.style.display = visible ? '' : 'none';
                if (visible) visibleCount += 1;
            });

            document.querySelectorAll('.category-section[data-category]').forEach(function (section) {
                var sectionCards = section.querySelectorAll('.tools-grid .tool-card');
                var hasVisible = Array.prototype.some.call(sectionCards, function (card) { return card.style.display !== 'none'; });
                section.style.display = !favoriteMode && hasVisible ? '' : 'none';
            });

            if (favoritesView && favoritesGrid) {
                favoritesGrid.textContent = '';
                var favoriteCards = cards.filter(function (card) {
                    return favoriteMatchesForCard(card, favorites) && matchesSearch(card, query);
                });
                favoriteCards.forEach(function (card) {
                    favoritesGrid.appendChild(card.cloneNode(true));
                });
                favoritesView.style.display = favoriteMode ? '' : 'none';
                visibleCount = favoriteMode ? favoriteCards.length : visibleCount;
            }

            if (count) count.textContent = String(favorites.length);
            if (total) total.textContent = String(favoritesView && favoritesGrid ? favoritesGrid.children.length : favorites.length);
            if (noResults) noResults.style.display = visibleCount === 0 ? '' : 'none';
        }

        function favoriteMatchesForCard(card, favorites) {
            return favorites.indexOf(card.getAttribute('data-fav')) !== -1;
        }

        document.addEventListener('click', function (event) {
            var button = event.target.closest && event.target.closest('.fav-btn');
            if (!button) return;
            event.preventDefault();
            event.stopPropagation();
            var key = button.getAttribute('data-fav');
            if (!key) return;
            var favorites = readFavorites();
            var index = favorites.indexOf(key);
            if (index === -1) favorites.push(key);
            else favorites.splice(index, 1);
            saveFavorites(favorites);
            updateFavoriteButtons(favorites);
            render();
        });

        function updateFavoriteButtons(favorites) {
            document.querySelectorAll('.fav-btn[data-fav]').forEach(function (button) {
                var active = favorites.indexOf(button.getAttribute('data-fav')) !== -1;
                button.classList.toggle('active', active);
                button.setAttribute('aria-pressed', String(active));
                button.innerHTML = active ? '&#9829;' : '&#9825;';
            });
        }

        if (filterSection) {
            filterSection.addEventListener('click', function (event) {
                var button = event.target.closest && event.target.closest('.filter-btn');
                if (!button) return;
                selectedCategory = button.getAttribute('data-category') || 'all';
                filterSection.querySelectorAll('.filter-btn').forEach(function (item) { item.classList.toggle('active', item === button); });
                render();
            });
        }
        if (search) {
            try {
                var initialQuery = new URLSearchParams(window.location.search).get('q');
                if (initialQuery) search.value = initialQuery;
            } catch (error) {}
            search.addEventListener('input', render);
        }
        if (favoritesFilter) favoritesFilter.addEventListener('click', function () { selectedCategory = 'favorites'; });
        if (clearButton) {
            clearButton.addEventListener('click', function () {
                saveFavorites([]);
                updateFavoriteButtons([]);
                render();
            });
        }
        var randomButton = document.getElementById('random-tool');
        if (randomButton) {
            randomButton.addEventListener('click', function () {
                var choices = cards.filter(function (card) { return card.style.display !== 'none'; });
                if (!choices.length) choices = cards;
                if (choices.length) window.location.href = choices[Math.floor(Math.random() * choices.length)].href;
            });
        }

        updateFavoriteButtons(readFavorites());
        render();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
}());
