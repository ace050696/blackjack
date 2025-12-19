/**
 * CardLoader Utility - Helps load and get card image keys
 */
export class CardLoader {
    /**
     * Loads all card images in the Preloader
     */
    static loadCards(scene) {
        const suits = ['Clubs', 'Diamonds', 'Hearts', 'Spades'];
        const values = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
        
        // Load all card images
        // The path is relative to 'assets' since Preloader sets that as the base path
        suits.forEach(suit => {
            values.forEach(value => {
                // Convert value name to number for getCardKey
                const valueNum = CardLoader.valueFromName(value);
                const key = CardLoader.getCardKey(suit.toLowerCase(), valueNum);
                const filename = `cards/${suit}_${value}.png`;
                scene.load.image(key, filename);
            });
        });
        
        // Load card back (we'll create it programmatically if not available)
        // You can add a card back image if you have one: scene.load.image('cardBack', 'cards/back.png');
    }
    
    /**
     * Converts card value name to number
     */
    static valueFromName(valueName) {
        if (valueName === 'A') return 1;
        if (valueName === 'J') return 11;
        if (valueName === 'Q') return 12;
        if (valueName === 'K') return 13;
        return parseInt(valueName);
    }
    
    /**
     * Gets the image key for a card based on suit and value
     * @param {string} suit - 'hearts', 'diamonds', 'clubs', 'spades'
     * @param {number} value - 1-13 (Ace=1, Jack=11, Queen=12, King=13)
     * @returns {string} The image key for Phaser
     */
    static getCardKey(suit, value) {
        // Convert suit to capitalized format
        const suitMap = {
            'hearts': 'Hearts',
            'diamonds': 'Diamonds',
            'clubs': 'Clubs',
            'spades': 'Spades'
        };
        
        const suitName = suitMap[suit] || suit;
        
        // Convert value to card notation
        let valueName;
        if (value === 1) valueName = 'A';
        else if (value === 11) valueName = 'J';
        else if (value === 12) valueName = 'Q';
        else if (value === 13) valueName = 'K';
        else valueName = value.toString();
        
        return `card_${suitName}_${valueName}`;
    }
}

