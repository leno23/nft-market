// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

contract TestERC721V2 is ERC721Enumerable, Ownable {
    using Strings for uint256;
    
    string private _baseTokenURI;
    
    // 每个 tokenId 可以有自己的 URI，如果没有设置则使用 baseURI
    mapping(uint256 => string) private _tokenURIs;

    constructor() ERC721("Troll NFT", "TROLL") Ownable(msg.sender) {}

    function mint(address to, uint256 tokenId) external onlyOwner {
        _mint(to, tokenId);
    }

    function batchMint(address to, uint256[] memory tokenIds) external onlyOwner {
        for (uint256 i = 0; i < tokenIds.length; i++) {
            _mint(to, tokenIds[i]);
        }
    }

    function setBaseURI(string memory baseURI) external onlyOwner {
        _baseTokenURI = baseURI;
    }

    function setTokenURI(uint256 tokenId, string memory uri) external onlyOwner {
        require(_ownerOf(tokenId) != address(0), "Token does not exist");
        _tokenURIs[tokenId] = uri;
    }

    function batchSetTokenURIs(uint256[] memory tokenIds, string[] memory uris) external onlyOwner {
        require(tokenIds.length == uris.length, "Arrays length mismatch");
        for (uint256 i = 0; i < tokenIds.length; i++) {
            require(_ownerOf(tokenIds[i]) != address(0), "Token does not exist");
            _tokenURIs[tokenIds[i]] = uris[i];
        }
    }

    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        require(_ownerOf(tokenId) != address(0), "Token does not exist");
        
        string memory _tokenURI = _tokenURIs[tokenId];
        
        // 如果有自定义的 tokenURI，使用它
        if (bytes(_tokenURI).length > 0) {
            return _tokenURI;
        }
        
        // 否则使用 baseURI + tokenId
        string memory base = _baseTokenURI;
        if (bytes(base).length > 0) {
            return string(abi.encodePacked(base, tokenId.toString()));
        }
        
        return "";
    }
}







