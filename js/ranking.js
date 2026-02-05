// 排行榜交互模块
class RankingManager {
    static currentRankingData = [];
    static currentFilters = {};

    // 初始化排行榜
    static init() {
        this.setupRankingInteractions();
        this.setupFilterHandlers();
    }

    // 设置排行榜交互
    static setupRankingInteractions() {
        // 排行榜项点击事件
        document.addEventListener('click', (e) => {
            const rankingItem = e.target.closest('.ranking-item');
            if (rankingItem) {
                this.handleRankingItemClick(rankingItem, e);
            }
        });

        // 排行榜项悬停效果
        document.addEventListener('mouseover', (e) => {
            const rankingItem = e.target.closest('.ranking-item');
            if (rankingItem) {
                this.handleRankingItemHover(rankingItem, true);
            }
        });

        document.addEventListener('mouseout', (e) => {
            const rankingItem = e.target.closest('.ranking-item');
            if (rankingItem) {
                this.handleRankingItemHover(rankingItem, false);
            }
        });
    }

    // 设置筛选器处理器
    static setupFilterHandlers() {
        const buildingFilter = document.getElementById('buildingFilter');
        const floorFilter = document.getElementById('floorFilter');

        if (buildingFilter) {
            buildingFilter.addEventListener('change', () => {
                this.applyFilters();
            });
        }

        if (floorFilter) {
            floorFilter.addEventListener('change', () => {
                this.applyFilters();
            });
        }
    }

    // 处理排行榜项点击
    static async handleRankingItemClick(item, event) {
        const rank = item.querySelector('.rank-number').textContent;
        const dormName = item.querySelector('.dorm-name').textContent;
        const specialTag = item.querySelector('.special-tag');
        
        // 如果点击的是特殊情况标志，显示特殊情况说明
        if (event.target === specialTag || event.target.closest('.special-tag')) {
            const detail = await this.getFullDormDetail(dormName);
            if (detail && detail.special) {
                alert(`特殊情况说明:\n${detail.specialReason || '特殊用电需求'}`);
                return;
            }
        }
        
        this.showDormDetailPopup(dormName, rank);
    }

    // 处理排行榜项悬停
    static handleRankingItemHover(item, isHover) {
        if (isHover) {
            item.style.transform = 'translateX(10px)';
            item.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.2)';
        } else {
            item.style.transform = 'translateX(0)';
            item.style.boxShadow = '0 5px 15px rgba(0, 0, 0, 0.08)';
        }
    }

    // 显示寝室详情弹窗
    static showDormDetailPopup(dormName, rank) {
        const detail = this.getDormDetailFromData(dormName);
        if (!detail) return;

        const popup = this.createDetailPopup(dormName, rank, detail);
        document.body.appendChild(popup);

        // 添加关闭事件
        const closeBtn = popup.querySelector('.close-popup');
        closeBtn.addEventListener('click', () => {
            popup.remove();
        });

        // 点击背景关闭
        popup.addEventListener('click', (e) => {
            if (e.target === popup) {
                popup.remove();
            }
        });
    }

    // 从数据中获取寝室详情
    static getDormDetailFromData(dormName) {
        return this.currentRankingData.find(dorm => dorm.dormNumber === dormName);
    }

    // 获取完整的寝室详情（包含特殊情况说明）
    static async getFullDormDetail(dormName) {
        // 模拟延迟
        await new Promise(resolve => setTimeout(resolve, 200));
        const dorms = API.getFixedDorms();
        return dorms.find(dorm => dorm.dormNumber === dormName) || dorms[0];
    }

    // 创建详情弹窗
    static createDetailPopup(dormName, rank, detail) {
        const popup = document.createElement('div');
        popup.className = 'detail-popup';
        popup.innerHTML = `
            <div class="popup-content">
                <button class="close-popup">&times;</button>
                <div class="popup-header">
                    <h3>${dormName} - 第${rank}名</h3>
                    <span class="dorm-location">${detail.building}号楼 ${detail.floor}层</span>
                </div>
                <div class="popup-stats">
                    <div class="stat-row">
                        <span class="stat-label">节约电量:</span>
                        <span class="stat-value">${detail.savedEnergy}度</span>
                    </div>
                    <div class="stat-row">
                        <span class="stat-label">进步幅度:</span>
                        <span class="stat-value ${detail.progress < 0 ? 'negative' : ''}">
                            ${detail.progress > 0 ? '+' : ''}${detail.progress}%
                        </span>
                    </div>
                    <div class="stat-row">
                        <span class="stat-label">排名状态:</span>
                        <span class="stat-value">${this.getRankStatus(rank)}</span>
                    </div>
                </div>
                ${detail.special ? `<div class="special-notice">⚠️ 特殊情况: ${detail.specialReason || '特殊用电需求'}</div>` : ''}
                <div class="popup-actions">
                    <button class="btn-share" onclick="RankingManager.shareRanking('${dormName}', ${rank})">
                        <i class="fas fa-share-alt"></i> 分享排名
                    </button>
                    <button class="btn-compare" onclick="RankingManager.compareWithAverage('${dormName}')">
                        <i class="fas fa-chart-bar"></i> 对比平均
                    </button>
                </div>
            </div>
        `;

        return popup;
    }

    // 获取排名状态描述
    static getRankStatus(rank) {
        const rankNum = parseInt(rank);
        if (rankNum === 1) return '🏆 冠军';
        if (rankNum <= 3) return '🥈 前三名';
        if (rankNum <= 10) return '⭐ 前十名';
        if (rankNum <= 20) return '👍 前二十名';
        return '📊 参与排名';
    }

    // 分享排名
    static shareRanking(dormName, rank) {
        const shareText = `我们的寝室 ${dormName} 在节能排名中获得了第${rank}名！💚\n一起为绿色校园贡献力量！#校园节能 #绿色生活`;
        
        if (navigator.share) {
            navigator.share({
                title: '校园节能排名',
                text: shareText,
                url: window.location.href
            }).catch(() => {
                this.copyToClipboard(shareText);
            });
        } else {
            this.copyToClipboard(shareText);
        }
    }

    // 复制到剪贴板
    static copyToClipboard(text) {
        navigator.clipboard.writeText(text).then(() => {
            alert('分享内容已复制到剪贴板！');
        }).catch(() => {
            prompt('请手动复制分享内容:', text);
        });
    }

    // 与平均值对比
    static compareWithAverage(dormName) {
        const detail = this.getDormDetailFromData(dormName);
        if (!detail) return;

        const averageSaved = this.calculateAverageSavedEnergy();
        const comparison = (detail.savedEnergy - averageSaved).toFixed(1);
        
        alert(`与平均水平对比：\n${dormName}: ${detail.savedEnergy}度\n平均水平: ${averageSaved}度\n差异: ${comparison > 0 ? '+' : ''}${comparison}度`);
    }

    // 计算平均节约电量
    static calculateAverageSavedEnergy() {
        if (this.currentRankingData.length === 0) return 0;
        
        const total = this.currentRankingData.reduce((sum, dorm) => 
            sum + parseFloat(dorm.savedEnergy), 0);
        return (total / this.currentRankingData.length).toFixed(1);
    }

    // 应用筛选器
    static async applyFilters() {
        const building = document.getElementById('buildingFilter').value;
        const floor = document.getElementById('floorFilter').value;

        this.currentFilters = { building, floor };
        
        try {
            const data = await API.getRankingData({
                ...this.currentFilters,
                period: 'day',
                type: 'saving'
            });
            
            this.currentRankingData = data;
            this.renderRanking(data);
        } catch (error) {
            console.error('应用筛选器失败:', error);
        }
    }

    // 渲染排行榜
    static renderRanking(data) {
        const rankingList = document.getElementById('rankingList');
        if (!rankingList) return;

        rankingList.innerHTML = '';

        if (data.length === 0) {
            rankingList.innerHTML = `
                <div class="no-data">
                    <i class="fas fa-search"></i>
                    <p>没有找到匹配的寝室数据</p>
                    <p>请尝试调整筛选条件</p>
                </div>
            `;
            return;
        }

        data.forEach((item, index) => {
            const rankingItem = this.createRankingItem(item, index + 1);
            rankingList.appendChild(rankingItem);
        });
    }

    // 创建排行榜项
    static createRankingItem(item, rank) {
        const div = document.createElement('div');
        div.className = `ranking-item rank-${rank} ${rank <= 3 ? 'top-3' : ''} ${item.special ? 'special' : ''}`;
        
        div.innerHTML = `
            <div class="rank-number">${rank}</div>
            <div class="rank-info">
                <div class="dorm-name">${item.dormNumber}</div>
                <div class="dorm-location">${item.building}号楼 ${item.floor}层</div>
                <div class="rank-stats">
                    <div class="stat-item">
                        <span class="stat-label">节约电量:</span>
                        <span class="stat-value">${item.savedEnergy}度</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">进步幅度:</span>
                        <span class="stat-value ${item.progress < 0 ? 'negative' : ''}">
                            ${item.progress > 0 ? '+' : ''}${item.progress}%
                        </span>
                    </div>
                </div>
            </div>
                ${item.special ? '<span class="special-tag" title="点击查看特殊情况说明">⚠️</span>' : ''}
        `;

        return div;
    }

    // 更新排行榜数据
    static updateRankingData(data) {
        this.currentRankingData = data;
        this.renderRanking(data);
    }
}

// 初始化排行榜管理器
document.addEventListener('DOMContentLoaded', () => {
    RankingManager.init();
});

// 全局排行榜管理器
window.RankingManager = RankingManager;
