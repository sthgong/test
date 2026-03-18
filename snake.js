class SnakeGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.scoreElement = document.getElementById('score');
        this.highScoreElement = document.getElementById('highScore');
        this.finalScoreElement = document.getElementById('finalScore');
        this.gameOverElement = document.getElementById('gameOver');
        this.startScreenElement = document.getElementById('startScreen');
        this.restartBtn = document.getElementById('restartBtn');
        this.startBtn = document.getElementById('startBtn');
        
        // 游戏配置
        this.gridSize = 20;
        this.tileCount = this.canvas.width / this.gridSize;
        this.speed = 8; // 初始速度
        
        // 游戏状态
        this.snake = [];
        this.food = {};
        this.direction = {x: 1, y: 0};
        this.nextDirection = {x: 1, y: 0};
        this.score = 0;
        this.highScore = localStorage.getItem('snakeHighScore') || 0;
        this.gameRunning = false;
        this.gamePaused = false;
        this.gameLoop = null;
        
        this.init();
    }
    
    init() {
        // 设置高分显示
        this.highScoreElement.textContent = this.highScore;
        
        // 绑定事件
        this.startBtn.addEventListener('click', () => this.startGame());
        this.restartBtn.addEventListener('click', () => this.restartGame());
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        
        // 显示开始界面
        this.showStartScreen();
    }
    
    startGame() {
        this.hideStartScreen();
        this.resetGame();
        this.gameRunning = true;
        this.gameLoop = setInterval(() => this.update(), 1000 / this.speed);
    }
    
    resetGame() {
        // 重置蛇的位置（从中间开始）
        this.snake = [
            {x: Math.floor(this.tileCount / 2), y: Math.floor(this.tileCount / 2)}
        ];
        
        // 重置方向
        this.direction = {x: 1, y: 0};
        this.nextDirection = {x: 1, y: 0};
        
        // 重置分数和速度
        this.score = 0;
        this.speed = 8;
        this.scoreElement.textContent = this.score;
        
        // 生成第一个食物
        this.generateFood();
        
        // 隐藏游戏结束界面
        this.hideGameOver();
    }
    
    generateFood() {
        let foodPosition;
        let foodOnSnake;
        
        do {
            foodOnSnake = false;
            foodPosition = {
                x: Math.floor(Math.random() * this.tileCount),
                y: Math.floor(Math.random() * this.tileCount)
            };
            
            // 检查食物是否生成在蛇身上
            for (let segment of this.snake) {
                if (segment.x === foodPosition.x && segment.y === foodPosition.y) {
                    foodOnSnake = true;
                    break;
                }
            }
        } while (foodOnSnake);
        
        this.food = foodPosition;
    }
    
    update() {
        if (this.gamePaused || !this.gameRunning) return;
        
        // 更新方向
        this.direction = {...this.nextDirection};
        
        // 计算新的头部位置
        const head = {...this.snake[0]};
        head.x += this.direction.x;
        head.y += this.direction.y;
        
        // 检查碰撞（墙壁）
        if (head.x < 0 || head.x >= this.tileCount || head.y < 0 || head.y >= this.tileCount) {
            this.gameOver();
            return;
        }
        
        // 检查碰撞（自身）
        for (let segment of this.snake) {
            if (head.x === segment.x && head.y === segment.y) {
                this.gameOver();
                return;
            }
        }
        
        // 移动蛇
        this.snake.unshift(head);
        
        // 检查是否吃到食物
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 10;
            this.scoreElement.textContent = this.score;
            
            // 每得50分增加速度
            if (this.score % 50 === 0) {
                this.speed += 1;
                clearInterval(this.gameLoop);
                this.gameLoop = setInterval(() => this.update(), 1000 / this.speed);
            }
            
            this.generateFood();
        } else {
            // 如果没有吃到食物，移除尾部
            this.snake.pop();
        }
        
        this.draw();
    }
    
    draw() {
        // 清空画布
        this.ctx.fillStyle = '#ecf0f1';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制网格线（可选）
        this.drawGrid();
        
        // 绘制蛇
        this.drawSnake();
        
        // 绘制食物
        this.drawFood();
        
        // 如果游戏暂停，显示暂停文字
        if (this.gamePaused) {
            this.drawPauseText();
        }
    }
    
    drawGrid() {
        this.ctx.strokeStyle = '#bdc3c7';
        this.ctx.lineWidth = 0.5;
        
        for (let i = 0; i < this.tileCount; i++) {
            // 垂直线
            this.ctx.beginPath();
            this.ctx.moveTo(i * this.gridSize, 0);
            this.ctx.lineTo(i * this.gridSize, this.canvas.height);
            this.ctx.stroke();
            
            // 水平线
            this.ctx.beginPath();
            this.ctx.moveTo(0, i * this.gridSize);
            this.ctx.lineTo(this.canvas.width, i * this.gridSize);
            this.ctx.stroke();
        }
    }
    
    drawSnake() {
        // 绘制蛇身
        for (let i = 0; i < this.snake.length; i++) {
            const segment = this.snake[i];
            
            // 蛇头用不同颜色
            if (i === 0) {
                this.ctx.fillStyle = '#e74c3c'; // 红色头部
            } else {
                // 渐变身体颜色
                const colorValue = Math.max(50, 255 - (i * 5));
                this.ctx.fillStyle = `rgb(46, 204, 113, ${0.7 + i * 0.03})`;
            }
            
            this.ctx.fillRect(
                segment.x * this.gridSize + 1,
                segment.y * this.gridSize + 1,
                this.gridSize - 2,
                this.gridSize - 2
            );
            
            // 绘制边框
            this.ctx.strokeStyle = '#2c3e50';
            this.ctx.lineWidth = 1;
            this.ctx.strokeRect(
                segment.x * this.gridSize + 1,
                segment.y * this.gridSize + 1,
                this.gridSize - 2,
                this.gridSize - 2
            );
        }
    }
    
    drawFood() {
        // 绘制食物（苹果）
        this.ctx.fillStyle = '#e74c3c';
        this.ctx.beginPath();
        const centerX = this.food.x * this.gridSize + this.gridSize / 2;
        const centerY = this.food.y * this.gridSize + this.gridSize / 2;
        const radius = this.gridSize / 2 - 2;
        this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        this.ctx.fill();
        
        // 食物高光效果
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.beginPath();
        this.ctx.arc(centerX - radius/3, centerY - radius/3, radius/4, 0, Math.PI * 2);
        this.ctx.fill();
    }
    
    drawPauseText() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.font = 'bold 48px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('游戏暂停', this.canvas.width / 2, this.canvas.height / 2);
        this.ctx.font = '24px Arial';
        this.ctx.fillText('按空格键继续', this.canvas.width / 2, this.canvas.height / 2 + 40);
    }
    
    handleKeyPress(e) {
        if (!this.gameRunning) return;
        
        switch(e.key) {
            case 'ArrowUp':
                if (this.direction.y === 0) this.nextDirection = {x: 0, y: -1};
                break;
            case 'ArrowDown':
                if (this.direction.y === 0) this.nextDirection = {x: 0, y: 1};
                break;
            case 'ArrowLeft':
                if (this.direction.x === 0) this.nextDirection = {x: -1, y: 0};
                break;
            case 'ArrowRight':
                if (this.direction.x === 0) this.nextDirection = {x: 1, y: 0};
                break;
            case ' ':
                e.preventDefault();
                this.togglePause();
                break;
        }
    }
    
    togglePause() {
        if (!this.gameRunning) return;
        
        this.gamePaused = !this.gamePaused;
        this.draw(); // 重绘以显示/隐藏暂停文字
    }
    
    gameOver() {
        this.gameRunning = false;
        clearInterval(this.gameLoop);
        
        // 更新最高分
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('snakeHighScore', this.highScore);
            this.highScoreElement.textContent = this.highScore;
        }
        
        // 显示游戏结束界面
        this.finalScoreElement.textContent = this.score;
        this.showGameOver();
    }
    
    restartGame() {
        this.hideGameOver();
        this.resetGame();
        this.gameRunning = true;
        this.gamePaused = false;
        this.gameLoop = setInterval(() => this.update(), 1000 / this.speed);
    }
    
    showStartScreen() {
        this.startScreenElement.classList.remove('hidden');
    }
    
    hideStartScreen() {
        this.startScreenElement.classList.add('hidden');
    }
    
    showGameOver() {
        this.gameOverElement.classList.remove('hidden');
    }
    
    hideGameOver() {
        this.gameOverElement.classList.add('hidden');
    }
}

// 当页面加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    new SnakeGame();
});