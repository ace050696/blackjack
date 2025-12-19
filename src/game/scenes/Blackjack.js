import { Scene } from 'phaser';
import { EventBus } from '../EventBus';
import { Card } from '../utils/Card';
import { Deck } from '../utils/Deck';
import { BlackjackGame } from '../utils/BlackjackGame';

/**
 * Blackjack Scene - Main game scene with UI and animations
 */
export class Blackjack extends Scene {
    constructor() {
        super('Blackjack');
    }

    create() {
        // Game dimensions (set before using them)
        this.gameWidth = 1024;
        this.gameHeight = 768;
        
        // Set background image (covers the entire screen)
        // The image will be scaled to fit the game dimensions
        const bg = this.add.image(0, 0, 'background');
        bg.setOrigin(0, 0); // Set origin to top-left corner
        bg.setDisplaySize(this.gameWidth, this.gameHeight); // Scale to game size
        bg.setDepth(-1); // Put it behind everything else
        
        // Also set camera background to match (in case image doesn't load)
        this.cameras.main.setBackgroundColor(0x000000); // Black fallback
        
        // Initialize game
        this.gameLogic = new BlackjackGame();
        this.deck = new Deck(this);
        this.playerCards = [];
        this.dealerCards = [];
        
        // Card positions
        this.deckPosition = { x: 100, y: 384 };
        this.playerStartX = 300;
        this.playerY = 600;
        this.dealerStartX = 300;
        this.dealerY = 150;
        this.cardSpacing = 70; // Reduced spacing since cards are smaller
        
        // Create UI
        this.createUI();
        
        // Create deck visual
        this.createDeckVisual();
        
        // Start new game
        this.startNewGame();
        
        EventBus.emit('current-scene-ready', this);
    }
    
    /**
     * Creates the UI elements (buttons, text displays)
     */
    createUI() {
        // Title
        this.add.text(this.gameWidth / 2, 30, 'BLACKJACK', {
            fontFamily: 'Arial Black',
            fontSize: 48,
            color: '#ffd700',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5);
        
        // Player score display
        this.playerScoreText = this.add.text(50, this.playerY + 60, 'Player: 0', {
            fontFamily: 'Arial',
            fontSize: 24,
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 2
        });
        
        // Dealer score display
        this.dealerScoreText = this.add.text(50, this.dealerY - 60, 'Dealer: ?', {
            fontFamily: 'Arial',
            fontSize: 24,
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 2
        });
        
        // Result text (hidden initially)
        this.resultText = this.add.text(this.gameWidth / 2, this.gameHeight / 2, '', {
            fontFamily: 'Arial Black',
            fontSize: 56,
            color: '#ffd700',
            stroke: '#000000',
            strokeThickness: 6
        }).setOrigin(0.5).setVisible(false);
        
        // Hit button
        this.hitButton = this.add.rectangle(700, 650, 150, 60, 0x2ecc71)
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', () => this.onHitClick())
            .on('pointerover', () => {
                this.hitButton.setFillStyle(0x27ae60);
                this.hitButton.setScale(1.05);
            })
            .on('pointerout', () => {
                this.hitButton.setFillStyle(0x2ecc71);
                this.hitButton.setScale(1);
            });
        
        this.add.text(700, 650, 'HIT', {
            fontFamily: 'Arial Black',
            fontSize: 28,
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5).setDepth(1);
        
        // Stand button
        this.standButton = this.add.rectangle(880, 650, 150, 60, 0xe74c3c)
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', () => this.onStandClick())
            .on('pointerover', () => {
                this.standButton.setFillStyle(0xc0392b);
                this.standButton.setScale(1.05);
            })
            .on('pointerout', () => {
                this.standButton.setFillStyle(0xe74c3c);
                this.standButton.setScale(1);
            });
        
        this.add.text(880, 650, 'STAND', {
            fontFamily: 'Arial Black',
            fontSize: 28,
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5).setDepth(1);
        
        // Double Down button (Rule 6: can double on any first two cards)
        this.doubleButton = this.add.rectangle(550, 650, 120, 60, 0xf39c12)
            .setInteractive({ useHandCursor: true })
            .setVisible(false)
            .on('pointerdown', () => this.onDoubleClick())
            .on('pointerover', () => {
                this.doubleButton.setFillStyle(0xe67e22);
                this.doubleButton.setScale(1.05);
            })
            .on('pointerout', () => {
                this.doubleButton.setFillStyle(0xf39c12);
                this.doubleButton.setScale(1);
            });
        
        this.doubleButtonText = this.add.text(550, 650, 'DOUBLE', {
            fontFamily: 'Arial Black',
            fontSize: 24,
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5).setVisible(false).setDepth(1);
        
        // Split button (Rule 4: can only split once)
        this.splitButton = this.add.rectangle(400, 650, 120, 60, 0x9b59b6)
            .setInteractive({ useHandCursor: true })
            .setVisible(false)
            .on('pointerdown', () => this.onSplitClick())
            .on('pointerover', () => {
                this.splitButton.setFillStyle(0x8e44ad);
                this.splitButton.setScale(1.05);
            })
            .on('pointerout', () => {
                this.splitButton.setFillStyle(0x9b59b6);
                this.splitButton.setScale(1);
            });
        
        this.splitButtonText = this.add.text(400, 650, 'SPLIT', {
            fontFamily: 'Arial Black',
            fontSize: 24,
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5).setVisible(false).setDepth(1);
        
        // New Game button (hidden initially)
        this.newGameButton = this.add.rectangle(this.gameWidth / 2, 550, 200, 60, 0x3498db)
            .setInteractive({ useHandCursor: true })
            .setVisible(false)
            .on('pointerdown', () => this.startNewGame())
            .on('pointerover', () => {
                this.newGameButton.setFillStyle(0x2980b9);
                this.newGameButton.setScale(1.05);
            })
            .on('pointerout', () => {
                this.newGameButton.setFillStyle(0x3498db);
                this.newGameButton.setScale(1);
            });
        
        this.newGameButtonText = this.add.text(this.gameWidth / 2, 550, 'NEW GAME', {
            fontFamily: 'Arial Black',
            fontSize: 28,
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5).setVisible(false).setDepth(1);
    }
    
    /**
     * Creates visual representation of the deck
     */
    createDeckVisual() {
        // Create a stack of cards visual
        this.deckVisual = this.add.graphics();
        this.deckVisual.fillStyle(0x1a4d8c);
        this.deckVisual.fillRoundedRect(-40, -56, 80, 112, 8);
        this.deckVisual.lineStyle(2, 0xffffff);
        this.deckVisual.strokeRoundedRect(-40, -56, 80, 112, 8);
        this.deckVisual.setPosition(this.deckPosition.x, this.deckPosition.y);
    }
    
    /**
     * Starts a new game
     */
    startNewGame() {
        // Reset game state
        this.gameLogic.reset();
        this.deck.reset();
        
        // Clear existing cards
        this.playerCards.forEach(card => card.destroy());
        this.dealerCards.forEach(card => card.destroy());
        this.playerCards = [];
        this.dealerCards = [];
        
        // Hide result and new game button
        this.resultText.setVisible(false);
        this.newGameButton.setVisible(false);
        this.newGameButtonText.setVisible(false);
        
        // Enable buttons
        this.hitButton.setInteractive(true);
        this.standButton.setInteractive(true);
        this.hitButton.setAlpha(1);
        this.standButton.setAlpha(1);
        
        // Hide double and split buttons initially
        this.doubleButton.setVisible(false);
        this.doubleButtonText.setVisible(false);
        this.splitButton.setVisible(false);
        this.splitButtonText.setVisible(false);
        
        // Update scores
        this.updateScores();
        
        // Deal initial cards
        this.dealInitialCards();
    }
    
    /**
     * Deals the initial 2 cards to player and dealer
     */
    dealInitialCards() {
        this.gameLogic.gameState = 'playing';
        
        // Deal first card to player
        setTimeout(() => {
            this.dealCardToPlayer(true);
        }, 300);
        
        // Deal first card to dealer (face down)
        setTimeout(() => {
            this.dealCardToDealer(false);
        }, 600);
        
        // Deal second card to player
        setTimeout(() => {
            this.dealCardToPlayer(true);
        }, 900);
        
        // Deal second card to dealer (face up)
        setTimeout(() => {
            this.dealCardToDealer(true);
            this.checkInitialBlackjack();
        }, 1200);
    }
    
    /**
     * Updates button visibility based on game state
     */
    updateButtonVisibility() {
        const canDouble = this.gameLogic.playerHand.length === 2 && !this.gameLogic.hasDoubled;
        const canSplit = this.gameLogic.canSplit();
        const canHit = this.gameLogic.gameState === 'playing' && 
                      !(this.gameLogic.splitFromAces && this.gameLogic.isSplitHand); // Rule 5: can't hit on split Aces
        
        // Show/hide double button (Rule 6: can double on any first two cards)
        if (canDouble && this.gameLogic.gameState === 'playing') {
            this.doubleButton.setVisible(true);
            this.doubleButtonText.setVisible(true);
            this.doubleButton.setInteractive(true);
            this.doubleButton.setAlpha(1);
        } else {
            this.doubleButton.setVisible(false);
            this.doubleButtonText.setVisible(false);
        }
        
        // Show/hide split button (Rule 4: can only split once)
        if (canSplit && this.gameLogic.gameState === 'playing') {
            this.splitButton.setVisible(true);
            this.splitButtonText.setVisible(true);
            this.splitButton.setInteractive(true);
            this.splitButton.setAlpha(1);
        } else {
            this.splitButton.setVisible(false);
            this.splitButtonText.setVisible(false);
        }
        
        // Enable/disable hit button (Rule 5: can't hit on split Aces)
        if (canHit) {
            this.hitButton.setInteractive(true);
            this.hitButton.setAlpha(1);
        } else {
            this.hitButton.setInteractive(false);
            this.hitButton.setAlpha(0.5);
        }
    }
    
    /**
     * Deals a card to the player
     */
    dealCardToPlayer(faceUp = true) {
        const cardData = this.deck.dealCard();
        const cardIndex = this.playerCards.length;
        const x = this.playerStartX + (cardIndex * this.cardSpacing);
        
        const card = new Card(this, cardData.suit, cardData.value, x, this.playerY);
        card.deal(this.deckPosition.x, this.deckPosition.y, x, this.playerY, 0, () => {
            if (faceUp) {
                card.flip();
            }
        });
        
        this.playerCards.push(card);
        this.gameLogic.playerHand.push(cardData);
        this.updateScores();
        this.updateButtonVisibility();
    }
    
    /**
     * Deals a card to the dealer
     */
    dealCardToDealer(faceUp = true) {
        const cardData = this.deck.dealCard();
        const cardIndex = this.dealerCards.length;
        const x = this.dealerStartX + (cardIndex * this.cardSpacing);
        
        const card = new Card(this, cardData.suit, cardData.value, x, this.dealerY);
        card.deal(this.deckPosition.x, this.deckPosition.y, x, this.dealerY, 0, () => {
            if (faceUp) {
                card.flip();
            }
        });
        
        this.dealerCards.push(card);
        this.gameLogic.dealerHand.push(cardData);
        this.updateScores();
    }
    
    /**
     * Checks if player or dealer has blackjack on initial deal
     * Rule 2: Push if both have blackjack
     * Rule 3: If dealer has natural blackjack, game concludes
     */
    checkInitialBlackjack() {
        // Rule 3: Check dealer's blackjack first (flip hidden card)
        if (this.dealerCards[0] && !this.dealerCards[0].isFaceUp) {
            this.dealerCards[0].flip();
            this.updateScores();
        }
        
        const playerBJ = this.gameLogic.isBlackjack(this.gameLogic.playerHand);
        const dealerBJ = this.gameLogic.isBlackjack(this.gameLogic.dealerHand);
        
        // Rule 3: If dealer has natural blackjack, game concludes
        if (dealerBJ) {
            // Rule 2: Push if both have blackjack
            if (playerBJ) {
                this.endGame('tie');
            } else {
                this.endGame('dealerWin');
            }
            return;
        }
        
        // If player has blackjack and dealer doesn't, player wins
        if (playerBJ) {
            this.endGame('playerWin');
            return;
        }
        
        // No blackjacks, continue game - show action buttons
        this.updateButtonVisibility();
    }
    
    /**
     * Handles Hit button click
     * Rule 5: Can't hit on split Aces
     */
    onHitClick() {
        if (this.gameLogic.gameState !== 'playing') return;
        
        // Rule 5: Can't hit on split Aces
        if (this.gameLogic.splitFromAces && this.gameLogic.isSplitHand) {
            return; // Button should be disabled, but double-check
        }
        
        // Deal card to player
        this.dealCardToPlayer(true);
        
        // After hitting, can't double anymore
        this.updateButtonVisibility();
        
        // Check if bust
        if (this.gameLogic.isBust(this.gameLogic.playerHand)) {
            // Flip dealer's hidden card
            if (this.dealerCards[0] && !this.dealerCards[0].isFaceUp) {
                this.dealerCards[0].flip();
            }
            this.endGame('playerBust');
        }
    }
    
    /**
     * Handles Double Down button click
     * Rule 6: Can double on any first two cards
     */
    onDoubleClick() {
        if (this.gameLogic.gameState !== 'playing') return;
        if (this.gameLogic.playerHand.length !== 2) return;
        if (this.gameLogic.hasDoubled) return;
        
        // Deal one card
        const cardData = this.deck.dealCard();
        const cardIndex = this.playerCards.length;
        const x = this.playerStartX + (cardIndex * this.cardSpacing);
        
        const card = new Card(this, cardData.suit, cardData.value, x, this.playerY);
        card.deal(this.deckPosition.x, this.deckPosition.y, x, this.playerY, 0, () => {
            card.flip();
        });
        
        this.playerCards.push(card);
        
        // Use game logic to process double
        const result = this.gameLogic.playerDouble(cardData);
        this.updateScores();
        
        // Disable all buttons
        this.hitButton.setInteractive(false);
        this.standButton.setInteractive(false);
        this.doubleButton.setInteractive(false);
        this.splitButton.setInteractive(false);
        this.hitButton.setAlpha(0.5);
        this.standButton.setAlpha(0.5);
        this.doubleButton.setAlpha(0.5);
        this.splitButton.setAlpha(0.5);
        
        if (result === 'bust') {
            // Flip dealer's hidden card
            if (this.dealerCards[0] && !this.dealerCards[0].isFaceUp) {
                this.dealerCards[0].flip();
            }
            this.endGame('playerBust');
        } else if (result === 'dealerTurn') {
            // Flip dealer's hidden card
            if (this.dealerCards[0] && !this.dealerCards[0].isFaceUp) {
                this.dealerCards[0].flip();
                this.updateScores();
            }
            // Start dealer's turn
            this.dealerPlay();
        }
    }
    
    /**
     * Handles Split button click
     * Rule 4: Can only split once
     * Rule 5: Can't hit on split Aces
     */
    onSplitClick() {
        if (this.gameLogic.gameState !== 'playing') return;
        if (!this.gameLogic.canSplit()) return;
        
        // Split the hand
        const secondCard = this.gameLogic.playerSplit();
        
        // For now, we'll implement a simplified split (just continue with first hand)
        // Full split implementation would require managing two separate hands
        // This is a basic implementation - you may want to enhance it later
        
        // After split, update button visibility
        this.updateButtonVisibility();
        
        // Note: Full split would require:
        // - Two separate hand displays
        // - Managing two sets of cards
        // - Playing each hand separately
        // This is a simplified version that marks the hand as split
    }
    
    /**
     * Handles Stand button click
     */
    onStandClick() {
        if (this.gameLogic.gameState !== 'playing') return;
        
        // Disable buttons
        this.hitButton.setInteractive(false);
        this.standButton.setInteractive(false);
        this.doubleButton.setInteractive(false);
        this.splitButton.setInteractive(false);
        this.hitButton.setAlpha(0.5);
        this.standButton.setAlpha(0.5);
        this.doubleButton.setAlpha(0.5);
        this.splitButton.setAlpha(0.5);
        
        // Flip dealer's hidden card
        if (this.dealerCards[0] && !this.dealerCards[0].isFaceUp) {
            this.dealerCards[0].flip();
            this.updateScores();
        }
        
        // Start dealer's turn
        this.gameLogic.playerStand();
        this.dealerPlay();
    }
    
    /**
     * Dealer plays automatically
     * Rule 7: Dealer always stands on 17
     */
    dealerPlay() {
        const dealerValue = this.gameLogic.calculateHandValue(this.gameLogic.dealerHand);
        
        // Rule 7: Dealer always stands on 17 (soft or hard)
        if (dealerValue >= 17) {
            // Dealer stands
            this.gameLogic.determineWinner();
            this.endGame(this.gameLogic.result);
        } else {
            // Dealer hits
            setTimeout(() => {
                this.dealCardToDealer(true);
                
                if (this.gameLogic.isBust(this.gameLogic.dealerHand)) {
                    this.endGame('dealerBust');
                } else {
                    // Continue dealer's turn
                    this.dealerPlay();
                }
            }, 800);
        }
    }
    
    /**
     * Updates the score displays
     */
    updateScores() {
        const playerValue = this.gameLogic.calculateHandValue(this.gameLogic.playerHand);
        this.playerScoreText.setText(`Player: ${playerValue}`);
        
        // Show dealer value only if first card is face up or game is over
        if (this.dealerCards.length > 0 && (this.dealerCards[0].isFaceUp || this.gameLogic.gameState === 'gameOver')) {
            const dealerValue = this.gameLogic.calculateHandValue(this.gameLogic.dealerHand);
            this.dealerScoreText.setText(`Dealer: ${dealerValue}`);
        } else {
            this.dealerScoreText.setText('Dealer: ?');
        }
    }
    
    /**
     * Ends the game and shows result
     */
    endGame(result) {
        this.gameLogic.gameState = 'gameOver';
        this.gameLogic.result = result;
        
        // Update scores one final time
        this.updateScores();
        
        // Show result with animation
        const message = this.gameLogic.getResultMessage();
        this.resultText.setText(message);
        this.resultText.setVisible(true);
        this.resultText.setScale(0);
        
        // Animate result text
        this.tweens.add({
            targets: this.resultText,
            scale: 1,
            duration: 500,
            ease: 'Back.easeOut',
            onComplete: () => {
                // Show new game button
                this.newGameButton.setVisible(true);
                this.newGameButtonText.setVisible(true);
            }
        });
        
        // Disable all buttons
        this.hitButton.setInteractive(false);
        this.standButton.setInteractive(false);
        this.doubleButton.setInteractive(false);
        this.splitButton.setInteractive(false);
        this.hitButton.setAlpha(0.5);
        this.standButton.setAlpha(0.5);
        this.doubleButton.setAlpha(0.5);
        this.splitButton.setAlpha(0.5);
    }
}

