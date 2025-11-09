-- 更新同步状态到接近当前区块
UPDATE ob_indexed_status 
SET last_indexed_block = 7587690
WHERE chain_id = 11155111 AND index_type = 6;

-- 查看更新后的状态
SELECT chain_id, index_type, last_indexed_block FROM ob_indexed_status WHERE chain_id = 11155111;
