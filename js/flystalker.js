

var jMain, player, platforms, cursors, stars, score, scoreText, newJump, landed, GRAV, VEL, DOWN, RIGHT, UP, LEFT, currentDown, lastDir, switchingDir;

score = 0;
newJump = false;
landed = true;
GRAV = 500;
VEL = 500;
DOWN = 0;
RIGHT = 1;
UP = 2;
LEFT = 3;
currentDown = DOWN;
lastDir = DOWN;
switchingDir = false;

jMain = {
    /**
     * Phaser scene that owns the game objects. Set in preload.
     */
    scene: null,
    /**
     *
     */
    preload: function() {
        jMain.scene = this;

        this.load.image('sky', 'assets/sky.png');
        this.load.image('ground', 'assets/platform.png');
        this.load.image('block', 'assets/landblock.png');
        this.load.image('star', 'assets/star.png');
        this.load.spritesheet('dude', 'assets/smalldude.png', { frameWidth: 32, frameHeight: 42 });

    },
    /**
     *
     */
    create: function() {
        var ground, ledge, i, star, worldHeight;

        worldHeight = this.scale.height;

        //  A simple background for our game
        this.add.image(0, 0, 'sky').setOrigin(0, 0);

        //  The platforms group contains the ground and the ledges we can jump on.
        //  Static bodies never move, which matches the old immovable bodies.
        platforms = this.physics.add.staticGroup();

        // Here we create the ground.
        //  Scale it to fit the width of the game (the original sprite is 400x32 in size)
        jMain.addPlatform(0, worldHeight - 64, 'ground', 2, 2);

        jMain.addPlatform(0, 0, 'ground', 2, 1);

        //  Now let's create some ledges
        jMain.addPlatform(400, 400, 'ground', 1, 1);
        jMain.addPlatform(-150, 250, 'ground', 1, 1);
        jMain.addPlatform(200, 100, 'ground', 1, 1);

        // jMain.addPlatform(750, 0, 'ground', 1, 1);
        jMain.addPlatform(768, 0, 'block', 1, 17);
        jMain.addPlatform(0, 0, 'block', 1, 17);

        // The player and its settings (origin defaults to the center)
        player = this.physics.add.sprite(32, worldHeight - 150, 'dude');
        // player.angle = 180;

        //  Player physics properties. Give the little guy a slight bounce.
        // player.body.bounce.y = 0.2;
        player.body.gravity.y = GRAV;
        player.body.collideWorldBounds = true;

        //  Our animation, walking.
        if (!this.anims.exists('on')) {
            this.anims.create({
                key: 'on',
                frames: this.anims.generateFrameNumbers('dude', { frames: [0, 1, 2, 1] }),
                frameRate: 10,
                repeat: -1
            });
        }

        //  Finally some stars to collect
        stars = this.physics.add.group();

        //  Here we'll create 10 of them evenly spaced apart
        for (i=1; i<11; i++)
        {
            star = stars.create(i * 70, 0, 'star');
            star.setOrigin(0, 0);
            star.body.gravity.y = 300;
            star.body.bounce.y = 0.7 + Math.random() * 0.2;
        }

        //  The score
        scoreText = this.add.text(16, 16, 'score: 0', { fontSize: '32px', color: '#000' });

        //  Our controls.
        cursors = this.input.keyboard.addKeys({
            'up': Phaser.Input.Keyboard.KeyCodes.W,
            'down': Phaser.Input.Keyboard.KeyCodes.S,
            'left': Phaser.Input.Keyboard.KeyCodes.A,
            'right': Phaser.Input.Keyboard.KeyCodes.D,
            'jump': Phaser.Input.Keyboard.KeyCodes.SPACE});

    },
    /**
     * Add a static platform positioned by its top-left corner, like Phaser 2 sprites.
     */
    addPlatform: function(x, y, key, scaleX, scaleY) {
        var platform = platforms.create(x, y, key);
        platform.setOrigin(0, 0);
        platform.setScale(scaleX, scaleY);
        platform.refreshBody();
        return platform;
    },
    /**
     *
     */
    update: function() {
        var physics = jMain.scene.physics;

        //  Collide the player and the stars with the platforms
        physics.collide(player, platforms);
        physics.collide(stars, platforms);

        //  Checks to see if the player overlaps with any of the stars, if he does call the collectStar function
        physics.overlap(player, stars, jMain.collectStar, null, this);

        if (!cursors.jump.isDown && !newJump) {
            newJump = true;
        }

        if (currentDown === DOWN) {
            jMain.gravityDown();
        }
        else if (currentDown === RIGHT) {
            jMain.gravityRight();
        }
        else if (currentDown === UP) {
            jMain.gravityUp();
        }
        else if (currentDown === LEFT) {
            jMain.gravityLeft();
        }

        if (cursors.down.isDown) {
            lastDir = DOWN;
        }
        else if (cursors.right.isDown) {
            lastDir = RIGHT;
        }
        else if (cursors.up.isDown) {
            lastDir = UP;
        }
        else if (cursors.left.isDown) {
            lastDir = LEFT;
        }
    },
    gravityDown: function() {
        player.body.velocity.x = 0;
        player.setFlipY(false);
        if (cursors.left.isDown) {
            player.body.velocity.x = -250;
            // player.animations.play('left');
            player.setFlipX(false);
            player.anims.play('on', true);
        }
        else if (cursors.right.isDown) {
            player.body.velocity.x = 250;
            // player.animations.play('right');
            player.setFlipX(true);
            player.anims.play('on', true);
        }
        else if (cursors.down.isDown) {
            player.body.velocity.x = 0;
        }
        else {
            //  Stand still
            player.anims.stop();
            player.body.velocity.x = 0;
            player.setFrame(3);
        }

        // Allow the player to jump if they are touching the ground.
        if (player.body.touching.down) {
            landed = true;
            if (switchingDir) {
                switchingDir = false;
            }
            if (cursors.jump.isDown && newJump) {
                player.body.gravity.x = 0;
                player.body.gravity.y = GRAV;
                player.body.velocity.y = -VEL;
                newJump = false;
                landed = false;
                console.log('JUMP');
            }
        }

        if (player.body.touching.right &&
            cursors.right.isDown) {
            jMain.setGravity(RIGHT);
        }
        else if (player.body.touching.up &&
                 cursors.up.isDown) {
            console.log('UP')
            currentDown = UP;
            player.body.velocity.x = 0;
            player.body.gravity.x = 0;
            player.body.gravity.y = -GRAV;
        }
        else if (player.body.touching.left &&
                 cursors.left.isDown) {
            jMain.setGravity(LEFT);
        }

        if (!switchingDir && landed && newJump && !player.body.touching.down) {
            if (lastDir === RIGHT) {
                player.body.velocity.x = 0;
                player.body.velocity.y = VEL;
                jMain.setGravity(LEFT);
                switchingDir = true;
            }
            else if (lastDir === LEFT) {
                player.body.velocity.x = 0;
                player.body.velocity.y = VEL;
                jMain.setGravity(RIGHT);
                switchingDir = true;
            }
        }
    },
    gravityRight: function() {
        player.body.velocity.y = 0;
        if (cursors.left.isDown) {
            player.body.velocity.y = 250;
            player.anims.play('on', true);
        }
        else if (cursors.right.isDown) {
            player.body.velocity.y = -250;
            player.anims.play('on', true);
        }
        else if (cursors.down.isDown) {
            player.body.velocity.y = 0;
        }
        else {
            //  Stand still
            player.anims.stop();
            player.body.velocity.y = 0;
            player.setFrame(3);
        }

        // Allow the player to jump if they are touching the ground.
        if (player.body.touching.right) {
            landed = true;
            if (switchingDir) {
                switchingDir = false;
            }
            if (cursors.jump.isDown && newJump) {
                currentDown = DOWN;
                player.body.gravity.x = 0;
                player.body.gravity.y = GRAV;
                player.body.velocity.x = -VEL;
                newJump = false;
                landed = false;
                console.log('JUMP');
            }
        }

        if (player.body.touching.up &&
            cursors.right.isDown) {
            jMain.setGravity(UP);
        }
        else if (player.body.touching.down &&
                 cursors.left.isDown) {
            jMain.setGravity(DOWN);
        }

        if (!switchingDir && landed && !player.body.touching.right) {
            if (lastDir === RIGHT) {
                player.body.velocity.x = VEL;
                player.body.velocity.y = 0;
                jMain.setGravity(DOWN);
                switchingDir = true;
            }
            else if (lastDir === LEFT) {
                player.body.velocity.x = VEL;
                player.body.velocity.y = 0;
                jMain.setGravity(UP);
                switchingDir = true;
            }
        }
    },
    gravityUp: function() {

        player.body.velocity.x = 0;
        player.setFlipY(true);
        if (cursors.left.isDown) {
            player.body.velocity.x = 250;
            player.setFlipX(true);
            player.anims.play('on', true);
        }
        else if (cursors.right.isDown) {
            player.body.velocity.x = -250;
            player.setFlipX(false);
            player.anims.play('on', true);
        }
        else if (cursors.down.isDown) {
            player.body.velocity.x = 0;
        }
        else {
            //  Stand still
            player.anims.stop();
            player.body.velocity.x = 0;
            player.setFrame(3);
        }

        // Allow the player to jump if they are touching the ground.
        if (player.body.touching.up) {
            landed = true;
            if (switchingDir) {
                switchingDir = false;
            }
            if (cursors.jump.isDown && newJump) {
                currentDown = DOWN;
                player.body.gravity.y = GRAV;
                player.body.velocity.y = VEL;
                newJump = false;
                landed = false;
                console.log('JUMP');
            }
        }

        if (player.body.touching.left &&
            cursors.right.isDown) {
            jMain.setGravity(LEFT);
        }
        else if (player.body.touching.right &&
                 cursors.left.isDown) {
            jMain.setGravity(RIGHT);
        }

        if (!switchingDir && landed && !player.body.touching.up) {
            if (lastDir === RIGHT) {
                player.body.velocity.x = 0;
                player.body.velocity.y = -VEL;
                jMain.setGravity(RIGHT);
                switchingDir = true;
            }
            else if (lastDir === LEFT) {
                player.body.velocity.x = 0;
                player.body.velocity.y = -VEL;
                jMain.setGravity(LEFT);
                switchingDir = true;
            }
        }
    },
    gravityLeft: function() {

        player.body.velocity.y = 0;
        if (cursors.left.isDown) {
            player.body.velocity.y = -250;
            player.anims.play('on', true);
        }
        else if (cursors.right.isDown) {
            player.body.velocity.y = 250;
            player.anims.play('on', true);
        }
        else if (cursors.down.isDown) {
            player.body.velocity.y = 0;
        }
        else {
            //  Stand still
            player.anims.stop();
            player.body.velocity.y = 0;
            player.setFrame(3);
        }

        // Allow the player to jump if they are touching the ground.
        if (player.body.touching.left) {
            landed = true;
            if (switchingDir) {
                switchingDir = false;
            }
            if (cursors.jump.isDown && newJump) {
                currentDown = DOWN;
                player.body.gravity.x = 0;
                player.body.gravity.y = GRAV;
                player.body.velocity.x = VEL;
                newJump = false;
                landed = false;
                console.log('JUMP');
            }
        }

        if (player.body.touching.down &&
            cursors.right.isDown) {
            jMain.setGravity(DOWN);
        }
        else if (player.body.touching.up &&
                 cursors.left.isDown) {
            jMain.setGravity(UP);
        }

        if (!switchingDir && landed && !player.body.touching.left) {
            if (lastDir === RIGHT) {
                player.body.velocity.x = -VEL;
                player.body.velocity.y = 0;
                jMain.setGravity(UP);
                switchingDir = true;
            }
            else if (lastDir === LEFT) {
                player.body.velocity.x = -VEL;
                player.body.velocity.y = 0;
                jMain.setGravity(DOWN);
                switchingDir = true;
            }
        }
    },
    setGravity: function(direction) {
        if (direction === DOWN) {
            console.log('DOWN')
            currentDown = DOWN;
            player.body.velocity.x = 0;
            player.body.gravity.x = 0;
            player.body.gravity.y = GRAV;
        }
        else if (direction === RIGHT) {
            console.log('RIGHT')
            currentDown = RIGHT;
            player.body.velocity.y = 0;
            player.body.gravity.x = GRAV;
            player.body.gravity.y = 0;
        }
        else if (direction === UP) {
            console.log('UP')
            currentDown = UP;
            player.body.velocity.x = 0;
            player.body.gravity.x = 0;
            player.body.gravity.y = -GRAV;
        }
        else if (direction === LEFT) {
            console.log('LEFT')
            currentDown = LEFT;
            player.body.velocity.y = 0;
            player.body.gravity.x = -GRAV;
            player.body.gravity.y = 0;
        }
    },
    /**
     *
     * @param player - 
     * @param star - 
     */
    collectStar: function(player, star) {
        // Removes the star from the screen
        star.disableBody(true, true);
        
        //  Add and update the score
        score += 10;
        scoreText.text = 'Score: ' + score;
        
    }
}
    
var game = new Phaser.Game({
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    parent: 'game-div',
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { x: 0, y: 0 }
        }
    },
    scene: {
        preload: jMain.preload,
        create: jMain.create,
        update: jMain.update
    }
});
