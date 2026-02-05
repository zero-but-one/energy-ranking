// 图表管理模块
class ChartManager {
    static chartInstance = null;

    // 初始化能源图表
    static initEnergyChart() {
        const ctx = document.getElementById('energyChart');
        if (!ctx) return;

        this.chartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: []
            },
            options: this.getChartOptions()
        });
    }

    // 渲染能源图表
    static renderEnergyChart(chartData) {
        if (!this.chartInstance) {
            this.initEnergyChart();
        }

        if (this.chartInstance) {
            this.chartInstance.data = chartData;
            this.chartInstance.update();
        }
    }

    // 获取图表配置选项 - 适配深色主题
    static getChartOptions() {
        return {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        color: '#94a3b8',
                        font: {
                            size: 14,
                            weight: '600'
                        },
                        padding: 20
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(10, 15, 28, 0.95)',
                    titleColor: '#f1f5f9',
                    bodyColor: '#94a3b8',
                    borderColor: '#00d4aa',
                    borderWidth: 1,
                    cornerRadius: 12,
                    displayColors: true,
                    padding: 12,
                    callbacks: {
                        label: function(context) {
                            return `${context.dataset.label}: ${context.parsed.y.toFixed(1)}度`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)'
                    },
                    ticks: {
                        color: '#64748b',
                        font: {
                            size: 12
                        }
                    }
                },
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)'
                    },
                    ticks: {
                        color: '#64748b',
                        font: {
                            size: 12
                        },
                        callback: function(value) {
                            return value + '度';
                        }
                    }
                }
            },
            animation: {
                duration: 1000,
                easing: 'easeOutQuart'
            },
            interaction: {
                intersect: false,
                mode: 'index'
            },
            elements: {
                line: {
                    tension: 0.4
                },
                point: {
                    radius: 4,
                    hoverRadius: 6,
                    backgroundColor: '#0a0f1c',
                    borderWidth: 2
                }
            }
        };
    }

    // 创建节约电量分布饼图
    static createDistributionChart(canvasId, data) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return;

        return new Chart(ctx, {
            type: 'pie',
            data: {
                labels: ['优秀节约', '良好节约', '一般节约', '需要改进'],
                datasets: [{
                    data: data,
                    backgroundColor: [
                        '#4CAF50',
                        '#8BC34A',
                        '#FFC107',
                        '#FF5722'
                    ],
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#333',
                            font: {
                                size: 12
                            }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.label}: ${context.parsed}%`;
                            }
                        }
                    }
                }
            }
        });
    }

    // 创建进度对比柱状图
    static createProgressChart(canvasId, data) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return;

        return new Chart(ctx, {
            type: 'bar',
            data: {
                labels: data.labels,
                datasets: [{
                    label: '进步幅度 (%)',
                    data: data.values,
                    backgroundColor: data.values.map(value => 
                        value > 0 ? 'rgba(76, 175, 80, 0.8)' : 'rgba(255, 87, 34, 0.8)'
                    ),
                    borderColor: data.values.map(value => 
                        value > 0 ? '#4CAF50' : '#FF5722'
                    ),
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            }
                        }
                    }
                }
            }
        });
    }

    // 更新图表数据
    static updateChartData(newData) {
        if (this.chartInstance) {
            this.chartInstance.data = newData;
            this.chartInstance.update();
        }
    }

    // 销毁图表实例
    static destroyChart() {
        if (this.chartInstance) {
            this.chartInstance.destroy();
            this.chartInstance = null;
        }
    }

    // 创建实时监控仪表盘
    static createRealtimeGauge(canvasId, value, maxValue = 100) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return;

        return new Chart(ctx, {
            type: 'doughnut',
            data: {
                datasets: [{
                    data: [value, maxValue - value],
                    backgroundColor: [
                        this.getGaugeColor(value / maxValue),
                        '#f0f0f0'
                    ],
                    borderWidth: 0,
                    circumference: 180,
                    rotation: 270
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '70%',
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        enabled: false
                    }
                }
            }
        });
    }

    // 根据数值获取仪表盘颜色
    static getGaugeColor(ratio) {
        if (ratio < 0.3) return '#4CAF50'; // 绿色 - 优秀
        if (ratio < 0.6) return '#FFC107'; // 黄色 - 良好
        if (ratio < 0.8) return '#FF9800'; // 橙色 - 一般
        return '#FF5722'; // 红色 - 需要改进
    }

    // 创建排行榜趋势图
    static createRankingTrendChart(canvasId, trendData) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return;

        return new Chart(ctx, {
            type: 'line',
            data: {
                labels: trendData.labels,
                datasets: [{
                    label: '排名变化',
                    data: trendData.ranks,
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        reverse: true, // 排名数字越小越好，所以反转Y轴
                        ticks: {
                            callback: function(value) {
                                return '第' + value + '名';
                            }
                        }
                    }
                }
            }
        });
    }
}

// 初始化图表
document.addEventListener('DOMContentLoaded', () => {
    ChartManager.initEnergyChart();
});

// 全局图表管理器
window.ChartManager = ChartManager;
