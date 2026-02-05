// 节能贴士功能模块
class TipsManager {
    constructor() {
        this.currentEnergyData = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        // 刷新建议按钮
        document.getElementById('refreshTips').addEventListener('click', () => {
            this.loadTips();
        });

        // 保存建议按钮
        document.getElementById('saveTips').addEventListener('click', () => {
            this.saveTips();
        });
    }

    async loadTips() {
        try {
            // 显示加载状态
            this.showLoading(true);

            // 获取当前用电数据
            const energyData = await this.getEnergyData();
            this.currentEnergyData = energyData;

            // 更新用电分析
            this.updateEnergyAnalysis(energyData);

            // 生成并显示节能建议
            const suggestions = this.generateSuggestions(energyData);
            this.renderSuggestions(suggestions);

        } catch (error) {
            console.error('加载节能建议失败:', error);
            this.showError('加载节能建议失败，请稍后重试');
        } finally {
            this.showLoading(false);
        }
    }

    async getEnergyData() {
        // 模拟从API获取用电数据
        // 实际应用中应该调用真实的API
        return new Promise((resolve) => {
            setTimeout(() => {
                // 生成模拟的用电数据
                const data = {
                    dailyUsage: (Math.random() * 10 + 5).toFixed(1), // 5-15度
                    nightUsage: (Math.random() * 30 + 20).toFixed(1), // 20-50%
                    acUsage: (Math.random() * 40 + 30).toFixed(1), // 30-70%
                    peakHours: ['18:00-22:00'],
                    applianceUsage: {
                        airConditioner: Math.random() * 50 + 30,
                        computer: Math.random() * 20 + 10,
                        lighting: Math.random() * 15 + 5,
                        other: Math.random() * 15 + 5
                    }
                };
                resolve(data);
            }, 1000);
        });
    }

    updateEnergyAnalysis(data) {
        document.getElementById('dailyUsage').textContent = `${data.dailyUsage}度`;
        document.getElementById('nightUsage').textContent = `${data.nightUsage}%`;
        document.getElementById('acUsage').textContent = `${data.acUsage}%`;
        
        // 更新用电分析图表
        this.renderEnergyUsageChart(data);
    }

    renderEnergyUsageChart(data) {
        const ctx = document.getElementById('energyUsageChart').getContext('2d');
        
        // 销毁现有图表（如果存在）
        if (this.energyUsageChart) {
            this.energyUsageChart.destroy();
        }

        this.energyUsageChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['空调', '电脑', '照明', '其他'],
                datasets: [{
                    label: '用电分布 (度)',
                    data: [
                        data.applianceUsage.airConditioner,
                        data.applianceUsage.computer,
                        data.applianceUsage.lighting,
                        data.applianceUsage.other
                    ],
                    backgroundColor: [
                        'rgba(76, 175, 80, 0.8)',
                        'rgba(52, 152, 219, 0.8)',
                        'rgba(243, 156, 18, 0.8)',
                        'rgba(149, 165, 166, 0.8)'
                    ],
                    borderColor: [
                        'rgba(76, 175, 80, 1)',
                        'rgba(52, 152, 219, 1)',
                        'rgba(243, 156, 18, 1)',
                        'rgba(149, 165, 166, 1)'
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    title: {
                        display: true,
                        text: '电器用电分布',
                        font: {
                            size: 14,
                            weight: 'bold'
                        },
                        color: '#333'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(0, 0, 0, 0.1)'
                        },
                        ticks: {
                            color: '#666'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            color: '#666'
                        }
                    }
                },
                animation: {
                    duration: 1000,
                    easing: 'easeOutQuart'
                }
            }
        });
    }

    generateSuggestions(data) {
        const suggestions = [];

        // 根据用电数据分析生成建议
        const dailyUsage = parseFloat(data.dailyUsage);
        const nightUsage = parseFloat(data.nightUsage);
        const acUsage = parseFloat(data.acUsage);

        // 1. 总体用电量建议
        if (dailyUsage > 12) {
            suggestions.push({
                icon: 'fa-bolt',
                title: '总体用电量较高',
                content: '您的日均用电量较高，建议检查是否有不必要的电器待机或过度使用。可以尝试在离开寝室时关闭所有电器电源。',
                impact: '预计可节约15-20%用电'
            });
        } else if (dailyUsage < 8) {
            suggestions.push({
                icon: 'fa-trophy',
                title: '用电习惯良好',
                content: '您的用电习惯很好！继续保持节能意识，可以在细节上进一步优化。',
                impact: '继续保持优秀表现'
            });
        }

        // 2. 夜间用电建议
        if (nightUsage > 35) {
            suggestions.push({
                icon: 'fa-moon',
                title: '夜间用电占比高',
                content: '您寝室的夜间用电占比较高，建议合理安排用电时间，避免夜间长时间使用大功率电器。',
                impact: '预计可节约10-15%夜间用电'
            });
        }

        // 3. 空调使用建议
        if (acUsage > 50) {
            suggestions.push({
                icon: 'fa-snowflake',
                title: '空调耗电较多',
                content: '空调是主要耗电设备，建议将温度设置在26℃以上，使用节能模式，并定期清洗滤网。',
                impact: '预计可节约20-30%空调用电'
            });
        }

        // 4. 通用节能建议
        suggestions.push({
            icon: 'fa-lightbulb',
            title: '使用节能灯具',
            content: '建议将普通灯泡更换为LED节能灯，节能灯比白炽灯节省80%的电能。',
            impact: '预计可节约80%照明用电'
        });

        suggestions.push({
            icon: 'fa-plug',
            title: '减少待机耗电',
            content: '电器待机也会消耗电能，建议使用带开关的插排，不用时彻底关闭电源。',
            impact: '预计可节约5-10%待机电能'
        });

        suggestions.push({
            icon: 'fa-fan',
            title: '合理使用风扇',
            content: '在天气不太炎热时，使用风扇代替空调，风扇的耗电量只有空调的10%。',
            impact: '预计可节约90%制冷用电'
        });

        suggestions.push({
            icon: 'fa-laptop',
            title: '电脑节能设置',
            content: '为电脑设置节能模式，调整屏幕亮度，不使用时可设置为睡眠模式。',
            impact: '预计可节约20-30%电脑用电'
        });

        // 随机选择3-5条建议
        return this.shuffleArray(suggestions).slice(0, Math.floor(Math.random() * 3) + 3);
    }

    renderSuggestions(suggestions) {
        const suggestionsList = document.getElementById('suggestionsList');
        suggestionsList.innerHTML = '';

        suggestions.forEach((suggestion, index) => {
            const suggestionItem = this.createSuggestionItem(suggestion, index);
            suggestionsList.appendChild(suggestionItem);
        });
    }

    createSuggestionItem(suggestion, index) {
        const div = document.createElement('div');
        div.className = 'suggestion-item';
        div.style.animationDelay = `${index * 0.1}s`;
        
        div.innerHTML = `
            <div class="suggestion-header">
                <div class="suggestion-icon">
                    <i class="fas ${suggestion.icon}"></i>
                </div>
                <h4 class="suggestion-title">${suggestion.title}</h4>
            </div>
            <div class="suggestion-content">
                ${suggestion.content}
            </div>
            <div class="suggestion-impact">
                <i class="fas fa-leaf"></i>
                ${suggestion.impact}
            </div>
        `;

        return div;
    }

    saveTips() {
        const suggestions = document.querySelectorAll('.suggestion-item');
        if (suggestions.length === 0) {
            this.showError('没有可保存的建议，请先加载建议');
            return;
        }

        // 创建保存内容
        let content = `# 一度领先 - 个性化节能建议\n\n`;
        content += `生成时间: ${new Date().toLocaleString('zh-CN')}\n\n`;

        suggestions.forEach((item, index) => {
            const title = item.querySelector('.suggestion-title').textContent;
            const text = item.querySelector('.suggestion-content').textContent;
            const impact = item.querySelector('.suggestion-impact').textContent;
            
            content += `## ${index + 1}. ${title}\n`;
            content += `${text}\n`;
            content += `💡 ${impact}\n\n`;
        });

        // 创建下载链接
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `节能建议-${new Date().toISOString().split('T')[0]}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        this.showSuccess('节能建议已保存成功！');
    }

    showLoading(show) {
        const buttons = document.querySelectorAll('.tips-actions button');
        const suggestionsList = document.getElementById('suggestionsList');

        buttons.forEach(btn => {
            btn.disabled = show;
        });

        if (show) {
            suggestionsList.classList.add('loading');
        } else {
            suggestionsList.classList.remove('loading');
        }
    }

    showError(message) {
        // 使用现有的通知系统
        if (typeof app !== 'undefined') {
            app.showError(message);
        } else {
            alert(message);
        }
    }

    showSuccess(message) {
        // 使用现有的通知系统
        if (typeof app !== 'undefined') {
            app.showSuccess(message);
        } else {
            alert(message);
        }
    }

    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }
}

// 在页面加载时初始化
document.addEventListener('DOMContentLoaded', () => {
    window.tipsManager = new TipsManager();
    
    // 监听导航到节能贴士页面
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            if (e.target.getAttribute('href') === '#tips') {
                // 延迟加载以确保页面切换完成
                setTimeout(() => {
                    window.tipsManager.loadTips();
                }, 100);
            }
        });
    });
});
