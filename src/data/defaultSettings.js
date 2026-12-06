

export const catNames = {
    N: 'Nhẫn',
    B: 'Bông tai'
  },
  supplierList = ['NCC01', 'NCC02', 'NCC03', 'NCC04'],
  materials = ['Bạc', 'Xi Vàng', 'Xi Kim'],
  patterns = ['Hột màu', 'Xoàn', 'Trái tim', 'Móc máy', 'Chữ', 'Xoắn', 'Đá hồ ly', 'Vuông xoàn', 'Khóa', 'Moi', 'Tròn', 'Hoa', 'Hột trắng', 'Kiểu thử nghiệm'];

export const nEnds = [300, 400, 500, 600, 700, 800, 900, 1100, 1400, 1700, 2000, 2400, 2700, 3000, 100000];

export const nChild = [[200, 250, 280, 300], [320, 350, 380, 400], [420, 450, 480, 500], [550, 600], [650, 700], [750, 800], [850, 900], [950, 1000, 1100], [1200, 1300, 1400], [1500, 1600, 1700], [1800, 1900, 2000], [2100, 2200, 2300, 2400], [2500, 2600, 2700], [2800, 2900, 3000], [3300, 3500, 4000, 100000]];

export const bEnds = [110, 140, 180, 210, 290, 450, 550, 650, 750, 850, 1000, 1200, 100000];

export const rr = (end, mode = '10000', dir = 'nearest', cycle = 100000, marks = '0') => ({
  end,
  mode,
  dir,
  cycle,
  marks
});

export function defaultSettings() {
  return {
    base: 220000,
    current: 180000,
    pct: 5,
    protect: true,
    threshold: 100000,
    epoch: 1,
    version: 1,
    bands: {
      start: 0,
      rows: [{
        end: 100000,
        rate: 100
      }, {
        end: 300000,
        rate: 100
      }, {
        end: 400000,
        rate: 90
      }, {
        end: 500000,
        rate: 80
      }, {
        end: 700000,
        rate: 70
      }, {
        end: 1000000,
        rate: 60
      }, {
        end: null,
        rate: 60
      }]
    },
    groups: {
      N: {
        start: 100000,
        useChildren: true,
        rows: nEnds.map((e, i) => ({
          code: 'N' + (i + 1),
          end: e * 1000,
          children: nChild[i].map((c, j) => ({
            code: String.fromCharCode(65 + j),
            end: c * 1000
          }))
        }))
      },
      B: {
        start: 10000,
        useChildren: false,
        rows: bEnds.map((e, i) => ({
          code: 'B' + (i + 1),
          end: e * 1000,
          children: []
        }))
      }
    },
    roundA: {
      start: 0,
      rows: [rr(100000), rr(200000, 'custom', 'nearest', 100000, '0, 30.000, 50.000, 80.000'), rr(500000, 'custom', 'nearest', 100000, '0, 20.000, 50.000, 80.000'), rr(1000000, '50000'), rr(50000000, '100000')]
    },
    roundB: {
      start: 0,
      rows: [rr(100000), rr(50000000)]
    }
  };
}

