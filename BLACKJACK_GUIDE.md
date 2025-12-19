# Blackjack Game Development Guide

## 🎮 Overview

This is a complete Blackjack game built with Phaser 3 and React. The game features:
- **Programmatic card rendering** (no image assets needed)
- **Smooth animations** for card dealing and flipping
- **Interactive UI** with hover effects
- **Complete game logic** (hit, stand, dealer AI, win/lose conditions)

## 📁 Project Structure

```
blackjack/
├── src/
│   ├── game/
│   │   ├── scenes/
│   │   │   ├── Blackjack.js      # Main game scene
│   │   │   ├── Boot.js            # Initial scene
│   │   │   ├── Preloader.js       # Asset loading
│   │   │   └── ...
│   │   ├── utils/
│   │   │   ├── Card.js            # Card rendering class
│   │   │   ├── Deck.js            # Deck management
│   │   │   └── BlackjackGame.js   # Game logic
│   │   ├── main.js                # Phaser config
│   │   └── EventBus.js            # Event system
│   ├── App.jsx                    # React wrapper
│   └── main.jsx                   # React entry point
```

## 🎯 Key Concepts for Beginners

### 1. **Phaser Scenes**
A Scene is like a "screen" in your game. Each scene has lifecycle methods:
- `create()` - Called when scene starts (setup your game here)
- `update()` - Called every frame (for continuous updates)

### 2. **Card Rendering**
Cards are created programmatically using:
- **Graphics** - For drawing shapes (card backgrounds)
- **Text** - For displaying suit symbols and values
- **Containers** - To group multiple elements together

### 3. **Animations (Tweens)**
Phaser uses "tweens" to animate properties:
```javascript
this.tweens.add({
    targets: card,        // What to animate
    x: 500,              // Target position
    duration: 500,        // How long (ms)
    ease: 'Power2'       // Animation style
});
```

### 4. **Game Logic Flow**
1. **Deal Initial Cards** - 2 cards to player, 2 to dealer (one hidden)
2. **Player Turn** - Player can Hit or Stand
3. **Dealer Turn** - Dealer hits until 17+
4. **Determine Winner** - Compare scores, check for busts

## 🎨 UI Components Explained

### Buttons
Buttons are created using `rectangle` shapes with interactivity:
```javascript
this.hitButton = this.add.rectangle(x, y, width, height, color)
    .setInteractive({ useHandCursor: true })
    .on('pointerdown', () => this.onHitClick())
    .on('pointerover', () => { /* hover effect */ });
```

### Text Displays
Score and result text use Phaser's text system:
```javascript
this.playerScoreText = this.add.text(x, y, 'Player: 0', {
    fontFamily: 'Arial',
    fontSize: 24,
    color: '#ffffff'
});
```

## 🃏 Card System

### Card Class (`Card.js`)
- **Renders cards** using graphics and text
- **Handles animations** (dealing, flipping)
- **Manages card state** (face up/down)

### Deck Class (`Deck.js`)
- **Creates 52-card deck** (4 suits × 13 values)
- **Shuffles cards** using Fisher-Yates algorithm
- **Deals cards** one at a time

### BlackjackGame Class (`BlackjackGame.js`)
- **Calculates hand values** (handles Aces as 1 or 11)
- **Checks for blackjack** (21 with 2 cards)
- **Determines winners** based on game rules

## 🎬 Animation System

### Card Dealing Animation
Cards slide from the deck position to their final position:
```javascript
card.deal(fromX, fromY, toX, toY, delay, callback)
```

### Card Flipping
Cards reveal by hiding the back and showing the front:
```javascript
card.flip() // Changes visibility of front/back
```

### Button Hover Effects
Buttons scale up on hover for visual feedback:
```javascript
.on('pointerover', () => button.setScale(1.05))
.on('pointerout', () => button.setScale(1))
```

## 🎮 How to Play

1. **Start Game** - Cards are automatically dealt
2. **Hit** - Take another card (try to get closer to 21)
3. **Stand** - End your turn (dealer plays automatically)
4. **Win Conditions**:
   - Closer to 21 than dealer (without going over)
   - Dealer busts (goes over 21)
   - Blackjack (21 with 2 cards)

## 🛠️ Customization Ideas

### Visual Improvements
- Add card images instead of programmatic rendering
- Add chip betting system
- Add sound effects
- Add particle effects for wins

### Gameplay Features
- Add betting/chips system
- Add split/double down options
- Add multiple hands
- Add statistics tracking

### Code Improvements
- Add unit tests for game logic
- Refactor into smaller components
- Add state management (Redux/Zustand)
- Add multiplayer support

## 📚 Learning Resources

- **Phaser 3 Docs**: https://photonstorm.github.io/phaser3-docs/
- **Phaser Examples**: https://labs.phaser.io/
- **React + Phaser**: This template shows how to integrate both

## 🐛 Common Issues

### Cards not showing?
- Check that Card class is properly imported
- Verify container positioning

### Buttons not working?
- Ensure `setInteractive()` is called
- Check that scene is active

### Animations not smooth?
- Adjust `duration` values
- Try different `ease` functions

## 🚀 Next Steps

1. **Test the game** - Play a few rounds
2. **Modify visuals** - Change colors, sizes, positions
3. **Add features** - Implement your own ideas
4. **Learn more** - Explore Phaser documentation

Happy coding! 🎉

