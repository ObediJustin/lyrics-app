class LyricsApp {
    constructor() {
        this.baseUrl = '/lyrics-app/api';
        this.currentPage = 1;
        this.itemsPerPage = 20;
        this.favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
        this.theme = localStorage.getItem('theme') || 'light';
        this.textSize = parseInt(localStorage.getItem('textSize') || '100');
        
        this.init();
    }
    
    init() {
        this.applyTheme();
        this.applyTextSize();
        this.setupEventListeners();
        this.checkOnlineStatus();
        this.loadPageContent();
        this.setupNavigation();
    }
    
    // Navigation
    setupNavigation() {
        // Navigation entre pages
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-page]')) {
                e.preventDefault();
                const page = e.target.getAttribute('data-page');
                this.navigateTo(page);
            }
            
            // Bouton retour
            if (e.target.matches('.back-btn') || e.target.closest('.back-btn')) {
                window.history.back();
            }
        });
        
        // Gestion du bouton d'accueil
        const homeBtn = document.getElementById('homeBtn');
        if (homeBtn) {
            homeBtn.addEventListener('click', () => this.navigateTo('index'));
        }
    }
    
    navigateTo(page) {
        switch(page) {
            case 'index':
                window.location.href = '../public/index.html';
                break;
            case 'chants':
                window.location.href = '../public/chants.html';
                break;
            case 'favorites':
                window.location.href = '../public/favorites.html';
                break;
            case 'search':
                window.location.href = '../public/search.html';
                break;
        }
    }
    
    // Thème
    applyTheme() {
        document.documentElement.setAttribute('data-theme', this.theme);
        document.body.classList.toggle('dark-mode', this.theme === 'dark');
        
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.innerHTML = this.theme === 'dark' ? '☀️' : '🌙';
            themeToggle.setAttribute('title', this.theme === 'dark' ? 'Mode clair' : 'Mode sombre');
        }
    }
    
    toggleTheme() {
        this.theme = this.theme === 'light' ? 'dark' : 'light';
        localStorage.setItem('theme', this.theme);
        this.applyTheme();
    }
    
    // Taille du texte
    applyTextSize() {
        document.body.style.fontSize = `${this.textSize}%`;
        
        const sizeDisplay = document.getElementById('textSizeDisplay');
        if (sizeDisplay) {
            sizeDisplay.textContent = `${this.textSize}%`;
        }
    }
    
    increaseTextSize() {
        if (this.textSize < 150) {
            this.textSize += 10;
            localStorage.setItem('textSize', this.textSize);
            this.applyTextSize();
        }
    }
    
    decreaseTextSize() {
        if (this.textSize > 80) {
            this.textSize -= 10;
            localStorage.setItem('textSize', this.textSize);
            this.applyTextSize();
        }
    }
    
    // Favoris
    toggleFavorite(chantId) {
        const index = this.favorites.indexOf(chantId);
        
        if (index === -1) {
            this.favorites.push(chantId);
            this.showMessage('Ajouté aux favoris', 'success');
        } else {
            this.favorites.splice(index, 1);
            this.showMessage('Retiré des favoris', 'info');
        }
        
        localStorage.setItem('favorites', JSON.stringify(this.favorites));
        this.updateFavoriteButton(chantId);
    }
    
    updateFavoriteButton(chantId) {
        const buttons = document.querySelectorAll(`[data-chant-id="${chantId}"]`);
        buttons.forEach(btn => {
            const isFavorite = this.favorites.includes(chantId);
            btn.innerHTML = isFavorite ? '❤️' : '🤍';
            btn.classList.toggle('active', isFavorite);
            btn.title = isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris';
        });
    }
    
    isFavorite(chantId) {
        return this.favorites.includes(chantId);
    }
    
    // API Calls
    async fetchCategories() {
        try {
            const response = await fetch(`${this.baseUrl}/getCategories.php`);
            const data = await response.json();
            
            if (data.success) {
                return data.data;
            } else {
                throw new Error(data.message);
            }
        } catch (error) {
            console.error('Erreur lors du chargement des catégories:', error);
            this.showMessage('Erreur de chargement des catégories', 'error');
            return [];
        }
    }
    
    async fetchChants(categorieId = 0, search = '') {
        try {
            let url = `${this.baseUrl}/getChants.php`;
            const params = new URLSearchParams();
            
            if (categorieId) params.append('categorie_id', categorieId);
            if (search) params.append('search', search);
            
            if (params.toString()) {
                url += '?' + params.toString();
            }
            
            const response = await fetch(url);
            const data = await response.json();
            
            if (data.success) {
                return data.data;
            } else {
                throw new Error(data.message);
            }
        } catch (error) {
            console.error('Erreur lors du chargement des chants:', error);
            this.showMessage('Erreur de chargement des chants', 'error');
            return [];
        }
    }
    
    async fetchChant(id) {
        try {
            const response = await fetch(`${this.baseUrl}/getChant.php?id=${id}`);
            const data = await response.json();
            
            if (data.success) {
                return data.data;
            } else {
                throw new Error(data.message);
            }
        } catch (error) {
            console.error('Erreur lors du chargement du chant:', error);
            this.showMessage('Erreur de chargement du chant', 'error');
            return null;
        }
    }
    
    // UI Helpers
    showMessage(message, type = 'info') {
        // Supprimer les anciens messages
        const oldMessages = document.querySelectorAll('.message');
        oldMessages.forEach(msg => msg.remove());
        
        const messageEl = document.createElement('div');
        messageEl.className = `message message-${type}`;
        messageEl.textContent = message;
        
        document.body.prepend(messageEl);
        
        // Auto-dismiss après 3 secondes
        setTimeout(() => {
            if (messageEl.parentNode) {
                messageEl.remove();
            }
        }, 3000);
    }
    
    // Partage
    shareChant(chant) {
        if (navigator.share) {
            navigator.share({
                title: chant.titre,
                text: `${chant.titre}\n\n${chant.paroles.substring(0, 100)}...`,
                url: window.location.href
            });
        } else {
            // Fallback pour les navigateurs qui ne supportent pas l'API Share
            const text = `${chant.titre}\n\n${chant.paroles.substring(0, 200)}...\n\nPartagé depuis Lyrics App`;
            navigator.clipboard.writeText(text).then(() => {
                this.showMessage('Texte copié dans le presse-papier', 'success');
            });
        }
    }
    
    // Gestion hors ligne
    checkOnlineStatus() {
        const offlineIndicator = document.getElementById('offlineIndicator');
        
        const updateOnlineStatus = () => {
            if (offlineIndicator) {
                if (navigator.onLine) {
                    offlineIndicator.classList.remove('show');
                } else {
                    offlineIndicator.classList.add('show');
                }
            }
        };
        
        window.addEventListener('online', updateOnlineStatus);
        window.addEventListener('offline', updateOnlineStatus);
        
        updateOnlineStatus(); // État initial
    }
    
    // Chargement du contenu de la page
    loadPageContent() {
        const path = window.location.pathname;
        
        if (path.includes('index.html') || path.endsWith('/')) {
            this.loadCategories();
        } else if (path.includes('chants.html')) {
            this.loadChantsList();
        } else if (path.includes('chant.html')) {
            this.loadChantDetail();
        } else if (path.includes('favorites.html')) {
            this.loadFavorites();
        } else if (path.includes('search.html')) {
            this.setupSearch();
        }
    }
    
    async loadCategories() {
        const container = document.getElementById('categoriesContainer');
        if (!container) return;
        
        container.innerHTML = '<div class="loading"><div class="loading-spinner"></div>Chargement...</div>';
        
        const categories = await this.fetchCategories();
        
        if (categories.length === 0) {
            container.innerHTML = '<div class="message message-error">Aucune catégorie trouvée</div>';
            return;
        }
        
        container.innerHTML = '';
        
        categories.forEach(category => {
            const categoryCard = document.createElement('a');
            categoryCard.href = `chants.html?categorie=${category.id}`;
            categoryCard.className = 'category-card';
            
            categoryCard.innerHTML = `
                <div class="category-icon">🎵</div>
                <h3>${category.nom}</h3>
            `;
            
            container.appendChild(categoryCard);
        });
    }
    
    async loadChantsList() {
        const container = document.getElementById('chantsList');
        if (!container) return;
        
        const urlParams = new URLSearchParams(window.location.search);
        const categorieId = urlParams.get('categorie') || 0;
        const search = urlParams.get('search') || '';
        
        container.innerHTML = '<div class="loading"><div class="loading-spinner"></div>Chargement...</div>';
        
        const chants = await this.fetchChants(categorieId, search);
        
        if (chants.length === 0) {
            container.innerHTML = '<div class="message message-error">Aucun chant trouvé</div>';
            return;
        }
        
        container.innerHTML = '';
        
        chants.forEach(chant => {
            const chantItem = document.createElement('div');
            chantItem.className = 'chant-item';
            chantItem.innerHTML = `
                <a href="chant.html?id=${chant.id}" style="text-decoration: none; color: inherit;">
                    <h3 class="chant-title">${chant.titre}</h3>
                    <div class="chant-meta">
                        <span>${chant.categorie}</span>
                        <span>${chant.views} vues</span>
                    </div>
                </a>
                <button class="favorite-btn ${this.isFavorite(chant.id) ? 'active' : ''}" 
                        data-chant-id="${chant.id}"
                        title="${this.isFavorite(chant.id) ? 'Retirer des favoris' : 'Ajouter aux favoris'}">
                    ${this.isFavorite(chant.id) ? '❤️' : '🤍'}
                </button>
            `;
            
            container.appendChild(chantItem);
        });
        
        // Ajouter les événements pour les favoris
        container.querySelectorAll('.favorite-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const chantId = parseInt(btn.getAttribute('data-chant-id'));
                this.toggleFavorite(chantId);
            });
        });
    }
    
    async loadChantDetail() {
        const urlParams = new URLSearchParams(window.location.search);
        const chantId = urlParams.get('id');
        
        if (!chantId) {
            this.showMessage('Chant non spécifié', 'error');
            return;
        }
        
        const container = document.getElementById('chantDetail');
        if (!container) return;
        
        container.innerHTML = '<div class="loading"><div class="loading-spinner"></div>Chargement...</div>';
        
        const chant = await this.fetchChant(chantId);
        
        if (!chant) {
            container.innerHTML = '<div class="message message-error">Chant non trouvé</div>';
            return;
        }
        
        // Formater les paroles
        const formattedLyrics = this.formatLyrics(chant.paroles);
        
        container.innerHTML = `
            <div class="chant-header">
                <h1>${chant.titre}</h1>
                <div class="chant-meta">
                    <span>${chant.categorie}</span>
                    <span>${chant.views} vues</span>
                </div>
            </div>
            
            <div class="chant-actions">
                <button class="btn favorite-btn ${this.isFavorite(chant.id) ? 'active' : ''}" 
                        id="favoriteBtn" 
                        data-chant-id="${chant.id}">
                    ${this.isFavorite(chant.id) ? '❤️ Favori' : '🤍 Favori'}
                </button>
                <button class="btn" id="shareBtn">
                    📤 Partager
                </button>
                ${chant.audio ? `<button class="btn" id="playBtn">▶️ Écouter</button>` : ''}
            </div>
            
            <div class="paroles-content" id="parolesContent">
                ${formattedLyrics}
            </div>
        `;
        
        // Ajouter les événements
        const favoriteBtn = document.getElementById('favoriteBtn');
        if (favoriteBtn) {
            favoriteBtn.addEventListener('click', () => {
                this.toggleFavorite(chant.id);
                favoriteBtn.innerHTML = this.isFavorite(chant.id) ? '❤️ Favori' : '🤍 Favori';
                favoriteBtn.classList.toggle('active', this.isFavorite(chant.id));
            });
        }
        
        const shareBtn = document.getElementById('shareBtn');
        if (shareBtn) {
            shareBtn.addEventListener('click', () => this.shareChant(chant));
        }
        
        const playBtn = document.getElementById('playBtn');
        if (playBtn && chant.audio) {
            playBtn.addEventListener('click', () => this.playAudio(chant));
        }
    }
    
    formatLyrics(lyrics) {
        // Remplacer les retours à la ligne par <br>
        let formatted = lyrics.replace(/\n/g, '<br>');
        
        // Détecter les refrains (lignes qui commencent par "Refrain" ou similaires)
        formatted = formatted.replace(/Refrain.*?:?<br>/gi, '<div class="refrain">Refrain :<br>');
        formatted = formatted.replace(/Couplet.*?:?<br>/gi, '<br><strong>Couplet :</strong><br>');
        
        return formatted;
    }
    
    async loadFavorites() {
        const container = document.getElementById('favoritesList');
        if (!container) return;
        
        if (this.favorites.length === 0) {
            container.innerHTML = '<div class="message message-info">Aucun favori pour le moment</div>';
            return;
        }
        
        container.innerHTML = '<div class="loading"><div class="loading-spinner"></div>Chargement...</div>';
        
        // Charger les détails de tous les favoris
        const favoritesPromises = this.favorites.map(id => this.fetchChant(id));
        const chants = await Promise.all(favoritesPromises);
        const validChants = chants.filter(chant => chant !== null);
        
        if (validChants.length === 0) {
            container.innerHTML = '<div class="message message-error">Erreur de chargement des favoris</div>';
            return;
        }
        
        container.innerHTML = '';
        
        validChants.forEach(chant => {
            const chantItem = document.createElement('div');
            chantItem.className = 'chant-item';
            chantItem.innerHTML = `
                <a href="chant.html?id=${chant.id}" style="text-decoration: none; color: inherit;">
                    <h3 class="chant-title">${chant.titre}</h3>
                    <div class="chant-meta">
                        <span>${chant.categorie}</span>
                        <span>${chant.views} vues</span>
                    </div>
                </a>
                <button class="btn btn-danger btn-small remove-favorite" 
                        data-chant-id="${chant.id}">
                    Retirer
                </button>
            `;
            
            container.appendChild(chantItem);
        });
        
        // Ajouter les événements pour retirer des favoris
        container.querySelectorAll('.remove-favorite').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const chantId = parseInt(btn.getAttribute('data-chant-id'));
                const index = this.favorites.indexOf(chantId);
                
                if (index !== -1) {
                    this.favorites.splice(index, 1);
                    localStorage.setItem('favorites', JSON.stringify(this.favorites));
                    btn.closest('.chant-item').remove();
                    this.showMessage('Retiré des favoris', 'success');
                    
                    // Si plus de favoris, afficher un message
                    if (this.favorites.length === 0) {
                        container.innerHTML = '<div class="message message-info">Aucun favori pour le moment</div>';
                    }
                }
            });
        });
    }
    
    setupSearch() {
        const searchInput = document.getElementById('searchInput');
        const searchResults = document.getElementById('searchResults');
        
        if (!searchInput || !searchResults) return;
        
        let searchTimeout;
        
        searchInput.addEventListener('input', async (e) => {
            clearTimeout(searchTimeout);
            
            const searchTerm = e.target.value.trim();
            
            if (searchTerm.length < 2) {
                searchResults.innerHTML = '<div class="message message-info">Tapez au moins 2 caractères</div>';
                return;
            }
            
            searchTimeout = setTimeout(async () => {
                searchResults.innerHTML = '<div class="loading"><div class="loading-spinner"></div>Recherche...</div>';
                
                const chants = await this.fetchChants(0, searchTerm);
                
                if (chants.length === 0) {
                    searchResults.innerHTML = '<div class="message message-error">Aucun résultat trouvé</div>';
                    return;
                }
                
                searchResults.innerHTML = '';
                
                chants.forEach(chant => {
                    const chantItem = document.createElement('div');
                    chantItem.className = 'chant-item';
                    chantItem.innerHTML = `
                        <a href="chant.html?id=${chant.id}" style="text-decoration: none; color: inherit;">
                            <h3 class="chant-title">${chant.titre}</h3>
                            <div class="chant-meta">
                                <span>${chant.categorie}</span>
                                <span>${chant.views} vues</span>
                            </div>
                        </a>
                    `;
                    
                    searchResults.appendChild(chantItem);
                });
            }, 500);
        });
    }
    
    playAudio(chant) {
        const audioPlayer = document.getElementById('audioPlayer');
        const playerTitle = document.getElementById('playerTitle');
        const playPauseBtn = document.getElementById('playPauseBtn');
        const progressBar = document.getElementById('progressBar');
        
        if (!audioPlayer) {
            this.createAudioPlayer();
            this.playAudio(chant); // Rappeler après création
            return;
        }
        
        // Mettre à jour les infos du player
        playerTitle.textContent = chant.titre;
        
        // Créer ou mettre à jour l'élément audio
        let audio = document.getElementById('currentAudio');
        if (!audio) {
            audio = document.createElement('audio');
            audio.id = 'currentAudio';
            audioPlayer.appendChild(audio);
        }
        
        audio.src = `../../uploads/audio/${chant.audio}`;
        
        // Gestion des événements audio
        audio.addEventListener('timeupdate', () => {
            const progress = (audio.currentTime / audio.duration) * 100;
            progressBar.style.width = `${progress}%`;
        });
        
        audio.addEventListener('ended', () => {
            playPauseBtn.innerHTML = '▶️';
        });
        
        // Afficher le player
        audioPlayer.classList.add('show');
        
        // Jouer la musique
        if (audio.paused) {
            audio.play();
            playPauseBtn.innerHTML = '⏸️';
        } else {
            audio.pause();
            playPauseBtn.innerHTML = '▶️';
        }
    }
    
    createAudioPlayer() {
        const playerHTML = `
            <div class="audio-player" id="audioPlayer">
                <div class="player-controls">
                    <button class="btn-icon" id="playPauseBtn">▶️</button>
                    <div class="player-info">
                        <div class="player-title" id="playerTitle"></div>
                        <div class="player-progress">
                            <div class="player-progress-bar" id="progressBar"></div>
                        </div>
                    </div>
                    <button class="btn-icon" id="closePlayer">✕</button>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', playerHTML);
        
        // Ajouter les événements
        const playPauseBtn = document.getElementById('playPauseBtn');
        const closeBtn = document.getElementById('closePlayer');
        const audioPlayer = document.getElementById('audioPlayer');
        
        playPauseBtn.addEventListener('click', () => {
            const audio = document.getElementById('currentAudio');
            if (audio) {
                if (audio.paused) {
                    audio.play();
                    playPauseBtn.innerHTML = '⏸️';
                } else {
                    audio.pause();
                    playPauseBtn.innerHTML = '▶️';
                }
            }
        });
        
        closeBtn.addEventListener('click', () => {
            const audio = document.getElementById('currentAudio');
            if (audio) {
                audio.pause();
            }
            audioPlayer.classList.remove('show');
        });
    }
    
    // Setup des événements globaux
    setupEventListeners() {
        // Thème
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => this.toggleTheme());
        }
        
        // Taille du texte
        const increaseBtn = document.getElementById('increaseTextSize');
        const decreaseBtn = document.getElementById('decreaseTextSize');
        
        if (increaseBtn) {
            increaseBtn.addEventListener('click', () => this.increaseTextSize());
        }
        
        if (decreaseBtn) {
            decreaseBtn.addEventListener('click', () => this.decreaseTextSize());
        }
        
        // Refresh pour les mises à jour en ligne
        window.addEventListener('online', () => {
            this.showMessage('Connexion rétablie', 'success');
        });
    }
}

// Initialiser l'application
document.addEventListener('DOMContentLoaded', () => {
    window.app = new LyricsApp();
});