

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
     *
     */
    preload: function() {

        game.load.image('sky', 'assets/sky.png');
        game.load.image('ground', 'assets/platform.png');
        game.load.image('block', 'assets/landblock.png');
        game.load.image('star', 'assets/star.png');
        game.load.spritesheet('dude', 'assets/smalldude.png', 32, 42);
        
    },
    /**
     *
     */
    create: function() {
        var ground, ledge, i, star;

        //  We're going to be using physics, so enable the Arcade Physics system
        game.physics.startSystem(Phaser.Physics.ARCADE);

        //  A simple background for our game
        game.add.sprite(0, 0, 'sky');

        //  The platforms group contains the ground and the 2 ledges we can jump on
        platforms = game.add.group();

        //  We will enable physics for any object that is created in this group
        platforms.enableBody = true;

        // Here we create the ground.
        ground = platforms.create(0, game.world.height - 64, 'ground');

        //  Scale it to fit the width of the game (the original sprite is 400x32 in size)
        ground.scale.setTo(2, 2);

        //  This stops it from falling away when you jump on it
        ground.body.immovable = true;

        ground = platforms.create(0, 0, 'ground');
        ground.scale.setTo(2, 1);
        ground.body.immovable = true;

        //  Now let's create two ledges
        ledge = platforms.create(400, 400, 'ground');
        ledge.body.immovable = true;

        ledge = platforms.create(-150, 250, 'ground');
        ledge.body.immovable = true;

        ledge = platforms.create(200, 100, 'ground');
        ledge.body.immovable = true;

        // ledge = platforms.create(750, 0, 'ground');
        ledge = platforms.create(768, 0, 'block');
        ledge.scale.setTo(1, 17);
        ledge.body.immovable = true;

        ledge = platforms.create(0, 0, 'block');
        ledge.scale.setTo(1, 17);
        ledge.body.immovable = true;

        // The player and its settings
        player = game.add.sprite(32, game.world.height - 150, 'dude');
        player.anchor.setTo(0.5, 0.5);
        // player.angle = 180;

        //  We need to enable physics on the player
        game.physics.arcade.enable(player);

        //  Player physics properties. Give the little guy a slight bounce.
        // player.body.bounce.y = 0.2;
        player.body.gravity.y = GRAV;
        player.body.collideWorldBounds = true;

        //  Our two animations, walking left and right.
        // player.animations.add('left', [0, 1, 2, 1], 10, true);
        // player.animations.add('right', [5, 6, 5, 8], 10, true);
        player.animations.add('on', [0, 1, 2, 1], 10, true);

        //  Finally some stars to collect
        stars = game.add.group();

        //  We will enable physics for any star that is created in this group
        stars.enableBody = true;

        //  Here we'll create 12 of them evenly spaced apart
        for (i=1; i<11; i++)
        {
            star = stars.create(i * 70, 0, 'star');
            star.body.gravity.y = 300;
            star.body.bounce.y = 0.7 + Math.random() * 0.2;
        }

        //  The score
        scoreText = game.add.text(16, 16, 'score: 0', { fontSize: '32px', fill: '#000' });

        //  Our controls.
        // cursors = game.input.keyboard.createCursorKeys();
        cursors = game.input.keyboard.addKeys({
            'up': Phaser.Keyboard.W,
            'down': Phaser.Keyboard.S,
            'left': Phaser.Keyboard.A,
            'right': Phaser.Keyboard.D,
            'jump': Phaser.Keyboard.SPACEBAR});
        
    },
    /**
     * 
     */
    update: function() {

        //  Collide the player and the stars with the platforms
        game.physics.arcade.collide(player, platforms);
        game.physics.arcade.collide(stars, platforms);

        //  Checks to see if the player overlaps with any of the stars, if he does call the collectStar function
        game.physics.arcade.overlap(player, stars, jMain.collectStar, null, this);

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
        player.scale.y = 1;
        if (cursors.left.isDown) {
            player.body.velocity.x = -250;
            // player.animations.play('left');
            player.scale.x = 1;
            player.animations.play('on');
        }
        else if (cursors.right.isDown) {
            player.body.velocity.x = 250;
            // player.animations.play('right');
            player.scale.x = -1;
            player.animations.play('on');
        }
        else if (cursors.down.isDown) {
            player.body.velocity.x = 0;
        }
        else {
            //  Stand still
            player.animations.stop();
            player.body.velocity.x = 0;
            player.frame = 3;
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
            player.animations.play('on');
        }
        else if (cursors.right.isDown) {
            player.body.velocity.y = -250;
            player.animations.play('on');
        }
        else if (cursors.down.isDown) {
            player.body.velocity.y = 0;
        }
        else {
            //  Stand still
            player.animations.stop();
            player.body.velocity.y = 0;
            player.frame = 3;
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
        player.scale.y = -1;
        if (cursors.left.isDown) {
            player.body.velocity.x = 250;
            player.scale.x = -1;
            player.animations.play('on');
        }
        else if (cursors.right.isDown) {
            player.body.velocity.x = -250;
            player.scale.x = 1;
            player.animations.play('on');
        }
        else if (cursors.down.isDown) {
            player.body.velocity.x = 0;
        }
        else {
            //  Stand still
            player.animations.stop();
            player.body.velocity.x = 0;
            player.frame = 3;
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
            player.animations.play('on');
        }
        else if (cursors.right.isDown) {
            player.body.velocity.y = 250;
            player.animations.play('on');
        }
        else if (cursors.down.isDown) {
            player.body.velocity.y = 0;
        }
        else {
            //  Stand still
            player.animations.stop();
            player.body.velocity.y = 0;
            player.frame = 3;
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
        star.kill();
        
        //  Add and update the score
        score += 10;
        scoreText.text = 'Score: ' + score;
        
    }
}
    
var game = new Phaser.Game(800, 600, Phaser.AUTO, '', {preload: jMain.preload, create: jMain.create, update: jMain.update });
