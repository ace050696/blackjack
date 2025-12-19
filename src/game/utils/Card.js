/**
 * Card Class - Represents a playing card
 * This uses card images from assets/cards folder
 */
import { CardLoader } from './CardLoader';

export class Card {
    constructor(scene, suit, value, x, y) {
        this.scene = scene;
        this.suit = suit; // 'hearts', 'diamonds', 'clubs', 'spades'
        this.value = value; // 1-13 (Ace=1, Jack=11, Queen=12, King=13)
        this.x = x;
        this.y = y;
        this.isFaceUp = false;
        this.cardSprite = null;
        
        // Card dimensions - consistent size for all cards
        this.width = 90;  // Smaller width
        this.height = 126; // Smaller height (maintains card aspect ratio ~0.714)
        
        this.createCard();
    }
    
    /**
     * Creates the visual card sprite using images
     */
    createCard() {
        // Get the image key for this card
        const cardImageKey = CardLoader.getCardKey(this.suit, this.value);
        
        // Create a container to hold card elements
        this.cardSprite = this.scene.add.container(this.x, this.y);
        
        // Create card back (shown when face down) - programmatic for now
        // You can replace this with an image if you have a card back image
        this.cardBack = this.scene.add.graphics();
        this.cardBack.fillStyle(0x1a4d8c);
        this.cardBack.fillRoundedRect(-this.width/2, -this.height/2, this.width, this.height, 6);
        this.cardBack.lineStyle(2, 0xffffff);
        this.cardBack.strokeRoundedRect(-this.width/2, -this.height/2, this.width, this.height, 6);
        // Add pattern to back (scaled to card size)
        this.cardBack.fillStyle(0x0f3a6b);
        const circleSize = 5;
        const offsetX = this.width * 0.25;
        const offsetY = this.height * 0.25;
        this.cardBack.fillCircle(-offsetX, -offsetY, circleSize);
        this.cardBack.fillCircle(offsetX, -offsetY, circleSize);
        this.cardBack.fillCircle(-offsetX, offsetY, circleSize);
        this.cardBack.fillCircle(offsetX, offsetY, circleSize);
        this.cardBack.fillCircle(0, 0, circleSize + 2);
        
        // Create card front using the actual card image
        this.cardFront = this.scene.add.image(0, 0, cardImageKey);
        this.cardFront.setOrigin(0.5); // Center the image
        
        // Set consistent size for all cards (regardless of original image size)
        this.cardFront.setDisplaySize(this.width, this.height);
        
        // Add to main container
        this.cardSprite.add([this.cardBack, this.cardFront]);
        
        // Initially show back
        this.cardFront.setVisible(false);
        this.cardBack.setVisible(true);
    }
    
    /**
     * Gets the display text for card value
     */
    getValueText() {
        if (this.value === 1) return 'A';
        if (this.value === 11) return 'J';
        if (this.value === 12) return 'Q';
        if (this.value === 13) return 'K';
        return this.value.toString();
    }
    
    /**
     * Gets the blackjack value of the card
     */
    getBlackjackValue() {
        if (this.value === 1) return 11; // Ace (can be 1 or 11, we'll handle that in game logic)
        if (this.value >= 11) return 10; // Face cards
        return this.value;
    }
    
    /**
     * Flips the card to show face
     */
    flip() {
        this.isFaceUp = true;
        this.cardBack.setVisible(false);
        this.cardFront.setVisible(true);
    }
    
    /**
     * Moves the card to a new position with animation
     */
    moveTo(x, y, duration = 500, callback = null) {
        this.scene.tweens.add({
            targets: this.cardSprite,
            x: x,
            y: y,
            duration: duration,
            ease: 'Power2',
            onComplete: () => {
                this.x = x;
                this.y = y;
                if (callback) callback();
            }
        });
    }
    
    /**
     * Animates card dealing (slide from deck)
     */
    deal(fromX, fromY, toX, toY, delay = 0, callback = null) {
        // Start from deck position
        this.cardSprite.setPosition(fromX, fromY);
        this.cardSprite.setScale(0);
        this.cardSprite.setAlpha(0);
        
        // Animate to position
        this.scene.tweens.add({
            targets: this.cardSprite,
            x: toX,
            y: toY,
            scaleX: 1,
            scaleY: 1,
            alpha: 1,
            duration: 400,
            delay: delay,
            ease: 'Back.easeOut',
            onComplete: () => {
                this.x = toX;
                this.y = toY;
                if (callback) callback();
            }
        });
    }
    
    /**
     * Removes the card from the scene
     */
    destroy() {
        if (this.cardSprite) {
            this.cardSprite.destroy();
        }
    }
}

