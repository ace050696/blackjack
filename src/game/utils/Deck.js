import { Card } from './Card';

/**
 * Deck Class - Manages unlimited decks (infinite deck simulation)
 * Rule 1: Unlimited Decks in play
 */
export class Deck {
    constructor(scene) {
        this.scene = scene;
        this.cards = [];
        this.createDeck();
        this.shuffle();
    }
    
    /**
     * Creates a standard 52-card deck
     */
    createDeck() {
        const suits = ['hearts', 'diamonds', 'clubs', 'spades'];
        const values = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]; // Ace to King
        
        this.cards = [];
        for (const suit of suits) {
            for (const value of values) {
                this.cards.push({ suit, value });
            }
        }
    }
    
    /**
     * Shuffles the deck using Fisher-Yates algorithm
     */
    shuffle() {
        for (let i = this.cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
        }
    }
    
    /**
     * Deals a card from unlimited decks
     * Rule 1: Unlimited Decks - Always reshuffle when low to simulate infinite deck
     */
    dealCard() {
        // If deck is getting low (less than 10 cards), add a new shuffled deck
        if (this.cards.length < 10) {
            const newDeck = [];
            const suits = ['hearts', 'diamonds', 'clubs', 'spades'];
            const values = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
            
            for (const suit of suits) {
                for (const value of values) {
                    newDeck.push({ suit, value });
                }
            }
            
            // Shuffle the new deck
            for (let i = newDeck.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [newDeck[i], newDeck[j]] = [newDeck[j], newDeck[i]];
            }
            
            // Add to existing cards
            this.cards = this.cards.concat(newDeck);
        }
        
        return this.cards.pop();
    }
    
    /**
     * Resets the deck (reshuffles)
     */
    reset() {
        this.createDeck();
        this.shuffle();
    }
}

