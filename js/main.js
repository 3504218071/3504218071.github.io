/**
 * 游戏入口模块
 * 作用：整合所有模块，初始化游戏（页面加载完成后执行）
 * 设计：作为程序入口，仅负责初始化，不包含业务逻辑
 */

// 导入事件模块（事件模块依赖其他所有模块）
import { initEvents } from "./event.js";
// 导入绘制模块的核心绘制方法（初始化棋盘）
import { drawCanvasBorder, drawChessboard } from "./render.js";

/**
 * 页面加载完成后初始化游戏
 * 触发时机：DOMContentLoaded事件（DOM树构建完成，无需等待图片等资源）
 */
document.addEventListener("DOMContentLoaded", () => {
    // 1. 获取页面核心DOM元素（画布、状态文本、重新开始按钮）
    const canvas = document.getElementById("myCanvas");
    const statusText = document.getElementById("status");
    const restartBtn = document.getElementById("restartBtn");

    // 2. 初始化事件模块（传递DOM元素，绑定交互事件）
    initEvents(canvas, statusText, restartBtn);

    // 3. 绘制初始棋盘（边框 + 网格 + 星位）
    drawCanvasBorder();
    drawChessboard();
});
