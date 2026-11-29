import {it,expect,vi} from 'vitest';
import {render,screen,fireEvent} from '@testing-library/react';
import {DiamondVIPCard} from '../website/DiamondVIPCard';
import {Website} from '../website/Website';
it('shows irreversible upgrade costs before copying instructions and never requests a wallet',async()=>{
 const writeText=vi.fn().mockResolvedValue(undefined);Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText}});
 render(<DiamondVIPCard/>);expect(screen.queryByText('3 枚普通水果 + 1 亿 3SHAPE')).toBeNull();
 fireEvent.click(screen.getByRole('button',{name:/Agent VIP 进阶入口/}));
 expect(screen.getByText('3 枚普通水果 + 1 亿 3SHAPE')).toBeVisible();
 expect(screen.getByText(/材料将永久转入黑洞/)).toBeVisible();
 fireEvent.click(screen.getByRole('button',{name:'复制 VIP 升级指令给 Agent'}));
 expect(await screen.findByRole('button',{name:'已复制给 Agent'})).toBeVisible();
 expect(writeText.mock.calls[0][0]).toContain('禁止无限授权');expect(writeText.mock.calls[0][0]).toContain('不重复发送');
});
it('keeps mainnet VIP out of the testnet interface',()=>{
 vi.stubEnv('VITE_THREE_SHAPE_NETWORK','bsc-testnet');
 try{render(<Website/>);expect(screen.queryByRole('region',{name:'Agent VIP 进阶入口'})).toBeNull();}finally{vi.unstubAllEnvs();}
});
