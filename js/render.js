/**
 * 绘制模块
 * 作用：负责所有画布绘制逻辑（边框、网格、星位、棋子）
 * 设计：纯绘制功能，不包含游戏逻辑，仅依赖配置参数
 */

// 导入配置常量（绘制所需的尺寸、颜色参数）
import { GRID_CONFIG, CHESS_CONFIG } from "./config.js";

/**
 * 全局绘制上下文（内部私有）
 * @type {HTMLCanvasElement|null} canvas - 画布DOM元素
 * @type {CanvasRenderingContext2D|null} ctx - 画布2D上下文（绘制核心对象）
 */
let canvas, ctx;

/**
 * 初始化绘制环境（必须在DOM加载完成后调用）
 * @param {HTMLCanvasElement} canvasElement - 画布DOM元素
 */
export function initRender(canvasElement) {
    canvas = canvasElement;
    ctx = canvas.getContext("2d"); // 获取2D绘制上下文（核心绘制工具）
}

/**
 * 绘制画布边框（模拟棋盘外框）
 * 作用：绘制画布最外层的木质边框（与CSS边框呼应，增强视觉统一）
 */
export function drawCanvasBorder() {
    ctx.beginPath(); // 开始新路径（避免与其他绘制冲突）
    // 绘制矩形：左上角(0,0)，宽高为画布宽高
    ctx.rect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#8b4513"; // 边框颜色：与CSS边框一致（棕褐色）
    ctx.lineWidth = 10; // 线宽：10px（与CSS边框厚度匹配）
    ctx.stroke(); // 执行绘制
}

/**
 * 绘制单条线（内部辅助函数，不对外暴露）
 * 作用：封装线的绘制逻辑，避免重复代码（绘制网格线使用）
 * @param {number} x0 - 起点X坐标
 * @param {number} y0 - 起点Y坐标
 * @param {number} x1 - 终点X坐标
 * @param {number} y1 - 终点Y坐标
 * @param {number} [lineWidth=4] - 线宽（默认4px，网格线默认宽度）
 */
function drawLine(x0, y0, x1, y1, lineWidth = 4) {
    ctx.beginPath();
    ctx.moveTo(x0, y0); // 移动到起点
    ctx.lineTo(x1, y1); // 绘制到终点
    ctx.strokeStyle = "#000000"; // 线条颜色：黑色（标准棋盘网格色）
    ctx.lineWidth = lineWidth; // 线宽
    ctx.stroke();
}

/**
 * 绘制棋盘（网格 + 星位 + 天元）
 * 步骤：1. 绘制19x19网格线；2. 绘制5个星位和天元
 */
export function drawChessboard() {
    // 1. 绘制网格线（19条横线 + 19条竖线）
    for (let i = 0; i < GRID_CONFIG.size; i++) {
        // 计算当前线条的位置（基于偏移量和格子大小）
        const pos = GRID_CONFIG.borderOffset + i * GRID_CONFIG.cellSize;
        // 绘制竖线：x=pos，y从偏移量到最大高度（19格总高度）
        drawLine(
            pos,
            GRID_CONFIG.borderOffset,
            pos,
            GRID_CONFIG.borderOffset +
                (GRID_CONFIG.size - 1) * GRID_CONFIG.cellSize
        );
        // 绘制横线：y=pos，x从偏移量到最大宽度（19格总宽度）
        drawLine(
            GRID_CONFIG.borderOffset,
            pos,
            GRID_CONFIG.borderOffset +
                (GRID_CONFIG.size - 1) * GRID_CONFIG.cellSize,
            pos
        );
    }

    // 2. 绘制星位和天元（标准五子棋点位：4个星位 + 1个天元）
    const starPoints = [
        [3, 3],
        [3, 15], // 左上、左下星位（第4行第4列，索引从0开始）
        [15, 3],
        [15, 15], // 右上、右下星位
        [9, 9], // 天元（棋盘中心，第10行第10列）
    ];
    // 遍历所有星位，绘制圆点
    starPoints.forEach(([x, y]) => {
        // 计算星位的实际坐标（基于偏移量和格子大小）
        const posX = GRID_CONFIG.borderOffset + x * GRID_CONFIG.cellSize;
        const posY = GRID_CONFIG.borderOffset + y * GRID_CONFIG.cellSize;
        ctx.beginPath();
        // 绘制圆形：圆心(posX, posY)，半径为配置值，0到2π弧度（完整圆形）
        ctx.arc(posX, posY, GRID_CONFIG.starPointRadius, 0, Math.PI * 2);
        ctx.fillStyle = "#000000"; // 填充色：黑色
        ctx.fill(); // 执行填充（实心圆点）
    });
}

/**
 * 绘制棋子（带立体渐变效果）
 * @param {number} x - 棋子在棋盘的X索引（0-18）
 * @param {number} y - 棋子在棋盘的Y索引（0-18）
 * @param {string} color - 棋子颜色（black/white）
 */
export function drawChess(x, y, color) {
    // 计算棋子的实际绘制坐标（棋盘索引转画布像素）
    const posX = GRID_CONFIG.borderOffset + x * GRID_CONFIG.cellSize;
    const posY = GRID_CONFIG.borderOffset + y * GRID_CONFIG.cellSize;

    // 创建径向渐变（增强棋子立体效果）
    // 参数：内圆中心点、内圆半径、外圆中心点、外圆半径
    const gradient = ctx.createRadialGradient(
        posX - 3,
        posY - 3,
        2, // 内圆：偏移3px，模拟高光位置
        posX - 3,
        posY - 3,
        CHESS_CONFIG.radius // 外圆：棋子半径
    );

    // 根据棋子颜色，设置对应的渐变配置
    const gradientConfig =
        color === "black"
            ? CHESS_CONFIG.blackGradient
            : CHESS_CONFIG.whiteGradient;
    // 给渐变添加颜色节点（按配置的stop和color）
    gradientConfig.forEach(({ stop, color }) =>
        gradient.addColorStop(stop, color)
    );

    // 绘制棋子主体（圆形）
    ctx.beginPath();
    ctx.arc(posX, posY, CHESS_CONFIG.radius, 0, Math.PI * 2); // 完整圆形
    ctx.fillStyle = gradient; // 填充色为渐变
    ctx.fill(); // 填充棋子

    // 绘制棋子边框（增强轮廓，区分黑白棋）
    ctx.strokeStyle = CHESS_CONFIG.borderColor[color]; // 边框颜色（配置值）
    ctx.lineWidth = 1; // 边框宽度（1px，精致不突兀）
    ctx.stroke(); // 绘制边框
}

/**
 * 清空画布（重新开始游戏时调用）
 * 作用：清除画布上所有绘制内容，恢复空白状态
 */
export function clearCanvas() {
    // 清除矩形：左上角(0,0)，宽高为画布宽高（清除整个画布）
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}
