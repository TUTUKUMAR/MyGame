const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 400,
  parent: 'game-container',
  physics: {
    default: 'arcade',
    arcade: { gravity: { y: 1200 }, debug: false }
  },
  scene: { preload, create, update }
};

const game = new Phaser.Game(config);

let player, cursors, scoreText;
let platforms, movingPlatforms, fallingPlatforms;
let coins, obstacles;
let score = 0;
let powerUps;

function preload() {
  // Player sprite sheet
  this.load.spritesheet('player', 'https://i.imgur.com/5w1e9Eh.png', { frameWidth:32, frameHeight:48 });
  
  // Platform images
  this.load.image('platform', 'https://i.imgur.com/2c3r2qB.png');
  this.load.image('spike', 'https://i.imgur.com/TrRrkVf.png');
  this.load.image('coin', 'https://i.imgur.com/0R8cXnm.png');
  
  // Powerups
  this.load.image('doubleJump', 'https://i.imgur.com/2v0lKfj.png');
  
  // Background layers
  this.load.image('bg1', 'https://i.imgur.com/r6v7B6s.png');
  this.load.image('bg2', 'https://i.imgur.com/1h7gYcC.png');
  this.load.image('bg3', 'https://i.imgur.com/7WxUw0v.png');
}

function create() {
  // Parallax background
  this.bg1 = this.add.tileSprite(0,0,800,400,'bg1').setOrigin(0,0);
  this.bg2 = this.add.tileSprite(0,0,800,400,'bg2').setOrigin(0,0);
  this.bg3 = this.add.tileSprite(0,0,800,400,'bg3').setOrigin(0,0);

  // Groups
  platforms = this.physics.add.staticGroup();
  movingPlatforms = this.physics.add.group({ allowGravity: false, immovable:true });
  fallingPlatforms = this.physics.add.group({ allowGravity: false, immovable:true });
  coins = this.physics.add.group();
  obstacles = this.physics.add.staticGroup();
  powerUps = this.physics.add.group();

  // Create static platforms
  platforms.create(400, 390, 'platform').setScale(2).refreshBody();
  platforms.create(700, 300, 'platform');

  // Moving platform
  let mp = movingPlatforms.create(300, 200, 'platform');
  mp.setVelocityX(100);

  // Falling platform
  let fp = fallingPlatforms.create(550, 250, 'platform');
  fp.touched = false;

  // Spikes
  obstacles.create(500, 370, 'spike');

  // Coins
  coins.create(350, 150, 'coin');
  coins.create(600, 250, 'coin');

  // Power-ups
  powerUps.create(450, 200, 'doubleJump');

  // Player
  player = this.physics.add.sprite(100, 300, 'player');
  player.setCollideWorldBounds(true);
  player.doubleJumpAvailable = true;

  // Animations
  this.anims.create({
    key: 'run', frames: this.anims.generateFrameNumbers('player',{start:0,end:3}),
    frameRate: 10, repeat: -1
  });
  this.anims.create({ key:'idle', frames:[{key:'player', frame:4}], frameRate:10 });

  cursors = this.input.keyboard.createCursorKeys();

  // Collisions
  this.physics.add.collider(player, platforms);
  this.physics.add.collider(player, movingPlatforms);
  this.physics.add.collider(player, fallingPlatforms, touchFalling, null, this);
  this.physics.add.collider(player, obstacles, hitObstacle, null, this);
  this.physics.add.overlap(player, coins, collectCoin, null, this);
  this.physics.add.overlap(player, powerUps, collectPowerUp, null, this);

  // Score text
  scoreText = this.add.text(16,16,'Score: 0',{fontSize:'24px', fill:'#000'});

  // Camera follow
  this.cameras.main.startFollow(player, true, 0.05, 0.05);
}

function update() {
  // Parallax background
  this.bg1.tilePositionX += 0.2;
  this.bg2.tilePositionX += 0.5;
  this.bg3.tilePositionX += 1;

  // Moving platform logic
  movingPlatforms.children.iterate(function(p){
    if(p.x <= 100) p.setVelocityX(100);
    if(p.x >= 700) p.setVelocityX(-100);
  });

  // Player movement
  if(cursors.left.isDown){
    player.setVelocityX(-160); player.anims.play('run', true); player.flipX=true;
  } else if(cursors.right.isDown){
    player.setVelocityX(160); player.anims.play('run', true); player.flipX=false;
  } else { player.setVelocityX(0); player.anims.play('idle', true); }

  // Jump
  if(Phaser.Input.Keyboard.JustDown(cursors.up)){
    if(player.body.touching.down){
      player.setVelocityY(-500);
      player.doubleJumpAvailable = true;
    } else if(player.doubleJumpAvailable){
      player.setVelocityY(-500);
      player.doubleJumpAvailable = false;
    }
  }

  // Increase score over time
  score += 0.05;
  scoreText.setText('Score: ' + Math.floor(score));
}

// Falling platform touched
function touchFalling(player, fp){ fp.touched = true; fp.y += 2; }

// Hit obstacle
function hitObstacle(){ score=0; scoreText.setText('Score: 0'); player.setX(100); player.setY(300); }

// Collect coin
function collectCoin(p, c){ c.disableBody(true,true); score +=10; }

// Collect powerup
function collectPowerUp(p, pu){ pu.disableBody(true,true); player.doubleJumpAvailable = true; pu.disableBody(true,true); }
