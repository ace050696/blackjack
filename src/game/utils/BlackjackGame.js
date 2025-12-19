/**
 * BlackjackGame Class - Handles all game logic
 */
export class BlackjackGame {
    constructor() {
        this.reset();
    }
    
    /**
     * Resets the game to initial state
     */
    reset() {
        this.playerHand = [];
        this.dealerHand = [];
        this.gameState = 'waiting'; // 'waiting', 'playing', 'dealerTurn', 'gameOver'
        this.result = null; // 'playerWin', 'dealerWin', 'tie', 'playerBust', 'dealerBust'
        this.hasDoubled = false; // Track if player doubled
        this.hasSplit = false; // Track if player split (Rule 4: can only split once)
        this.isSplitHand = false; // Track if current hand is from split
        this.splitFromAces = false; // Track if split was from Aces (Rule 5: can't hit on split Aces)
    }
    
    /**
     * Calculates hand value (handles Aces as 1 or 11)
     */
    calculateHandValue(hand) {
        let value = 0;
        let aces = 0;
        
        for (const card of hand) {
            if (card.value === 1) {
                aces++;
                value += 11;
            } else if (card.value >= 11) {
                value += 10;
            } else {
                value += card.value;
            }
        }
        
        // Adjust for aces (if over 21, count aces as 1 instead of 11)
        while (value > 21 && aces > 0) {
            value -= 10;
            aces--;
        }
        
        return value;
    }
    
    /**
     * Checks if hand is blackjack (21 with 2 cards)
     */
    isBlackjack(hand) {
        return hand.length === 2 && this.calculateHandValue(hand) === 21;
    }
    
    /**
     * Checks if hand is bust (over 21)
     */
    isBust(hand) {
        return this.calculateHandValue(hand) > 21;
    }
    
    /**
     * Player hits (takes another card)
     */
    playerHit(card) {
        this.playerHand.push(card);
        
        if (this.isBust(this.playerHand)) {
            this.gameState = 'gameOver';
            this.result = 'playerBust';
            return 'bust';
        }
        
        return 'continue';
    }
    
    /**
     * Player stands (ends their turn)
     */
    playerStand() {
        this.gameState = 'dealerTurn';
        return 'dealerTurn';
    }
    
    /**
     * Dealer plays (hits until 17 or higher)
     */
    dealerPlay(dealCardCallback) {
        // Dealer must hit until they have 17 or higher
        while (this.calculateHandValue(this.dealerHand) < 17) {
            const card = dealCardCallback();
            this.dealerHand.push(card);
            
            if (this.isBust(this.dealerHand)) {
                this.gameState = 'gameOver';
                this.result = 'dealerBust';
                return 'bust';
            }
        }
        
        // Determine winner
        this.gameState = 'gameOver';
        this.determineWinner();
        return 'done';
    }
    
    /**
     * Determines the winner after both players have finished
     * Rule 2: Push if both have blackjack
     */
    determineWinner() {
        const playerValue = this.calculateHandValue(this.playerHand);
        const dealerValue = this.calculateHandValue(this.dealerHand);
        
        const playerBJ = this.isBlackjack(this.playerHand);
        const dealerBJ = this.isBlackjack(this.dealerHand);
        
        // Rule 2: Push if both have blackjack
        if (playerBJ && dealerBJ) {
            this.result = 'tie';
        } else if (playerBJ && !dealerBJ) {
            this.result = 'playerWin';
        } else if (dealerBJ && !playerBJ) {
            this.result = 'dealerWin';
        } else if (playerValue > dealerValue) {
            this.result = 'playerWin';
        } else if (dealerValue > playerValue) {
            this.result = 'dealerWin';
        } else {
            this.result = 'tie';
        }
    }
    
    /**
     * Player doubles down (Rule 6: can double on any first two cards)
     */
    playerDouble(card) {
        if (this.playerHand.length !== 2) {
            return 'invalid'; // Can only double on first two cards
        }
        
        this.hasDoubled = true;
        this.playerHand.push(card);
        
        if (this.isBust(this.playerHand)) {
            this.gameState = 'gameOver';
            this.result = 'playerBust';
            return 'bust';
        }
        
        // After doubling, player must stand
        this.gameState = 'dealerTurn';
        return 'dealerTurn';
    }
    
    /**
     * Checks if player can split (Rule 4: can only split once)
     */
    canSplit() {
        // Can only split if:
        // 1. Has exactly 2 cards
        // 2. Both cards have the same value
        // 3. Hasn't split before (Rule 4)
        if (this.playerHand.length !== 2) return false;
        if (this.hasSplit) return false; // Rule 4: can only split once
        
        const card1 = this.playerHand[0];
        const card2 = this.playerHand[1];
        
        // Cards have same value (Ace=1, face cards=10)
        const value1 = card1.value === 1 ? 1 : (card1.value >= 11 ? 10 : card1.value);
        const value2 = card2.value === 1 ? 1 : (card2.value >= 11 ? 10 : card2.value);
        
        return value1 === value2;
    }
    
    /**
     * Player splits hand (Rule 4: can only split once, Rule 5: can't hit on split Aces)
     */
    playerSplit() {
        if (!this.canSplit()) {
            return 'invalid';
        }
        
        this.hasSplit = true;
        const isAces = this.playerHand[0].value === 1 && this.playerHand[1].value === 1;
        this.splitFromAces = isAces;
        this.isSplitHand = true;
        
        // Return the second card to be used in the split hand
        return this.playerHand.pop();
    }
    
    /**
     * Gets the result message
     */
    getResultMessage() {
        switch (this.result) {
            case 'playerWin':
                return 'You Win!';
            case 'dealerWin':
                return 'Dealer Wins!';
            case 'tie':
                return 'Push (Tie)!';
            case 'playerBust':
                return 'Bust! Dealer Wins!';
            case 'dealerBust':
                return 'Dealer Busts! You Win!';
            default:
                return '';
        }
    }
}

