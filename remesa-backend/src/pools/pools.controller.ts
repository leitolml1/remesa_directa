import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { PoolsService } from './pools.service';

@Controller('pools')
export class PoolsController {
  constructor(private readonly pools: PoolsService) {}

  /** GET /pools -> todos los pools conocidos, mas nuevos primero */
  @Get()
  getAll() {
    return this.pools.getAllPools();
  }

  /** GET /pools/created/:address -> pools creados por una wallet */
  @Get('created/:address')
  getCreatedBy(@Param('address') address: string) {
    return this.pools.getPoolsCreatedBy(address);
  }

  /** GET /pools/:id -> detalle de un pool + su lista de contribuciones */
  @Get(':id')
  getOne(@Param('id', ParseIntPipe) id: number) {
    const pool = this.pools.getPool(id);
    const contributions = this.pools.getContributions(id);
    return { pool, contributions };
  }
}