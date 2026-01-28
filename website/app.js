/**
 * CLAWD NFT Minting DApp
 * Built for Base Mainnet
 */

const CONFIG = {
    contractAddress: "0x44c02B70110Aff06375c0661cc0cA6421dAeF610",
    chainId: 8453,
    chainIdHex: "0x2105",
    chainName: "Base",
    rpcUrl: "https://mainnet.base.org",
    blockExplorer: "https://basescan.org",
    mintPrice: 0.001,
    maxQuantity: 10
};

const ABI = [
    "function mint() external payable returns (uint256)",
    "function mintBatch(uint256 quantity) external payable returns (uint256[])",
    "function totalSupply() external view returns (uint256)",
    "function MAX_SUPPLY() external view returns (uint256)",
    "function MINT_PRICE() external view returns (uint256)",
    "function previewSVG(uint256 tokenId) external view returns (string)",
    "function getSVG(uint256 tokenId) external view returns (string)",
    "function getTraits(uint256 tokenId) external view returns (string, string, string, string, string, string, string, bool)",
    "function ownerOf(uint256 tokenId) external view returns (address)",
    "function balanceOf(address owner) external view returns (uint256)",
    "event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)"
];

// State
let state = {
    provider: null,
    signer: null,
    contract: null,
    address: null,
    quantity: 1,
    isConnected: false,
    isMinting: false
};

// DOM Elements
const elements = {};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    cacheElements();
    setupEventListeners();
    initializeApp();
});

function cacheElements() {
    elements.connectBtn = document.getElementById('connectBtn');
    elements.mintBtn = document.getElementById('mintBtn');
    elements.totalMinted = document.getElementById('totalMinted');
    elements.quantity = document.getElementById('quantity');
    elements.totalPrice = document.getElementById('totalPrice');
    elements.statusMessage = document.getElementById('statusMessage');
    elements.networkBadge = document.getElementById('networkBadge');
    elements.galleryGrid = document.getElementById('galleryGrid');
    elements.galleryLoading = document.getElementById('galleryLoading');
    elements.successModal = document.getElementById('successModal');
    elements.decreaseQty = document.getElementById('decreaseQty');
    elements.increaseQty = document.getElementById('increaseQty');
    elements.closeSuccess = document.getElementById('closeSuccess');
    elements.viewOnOpenSea = document.getElementById('viewOnOpenSea');
    elements.successMessage = document.getElementById('successMessage');
    elements.revealedRobot = document.getElementById('revealedRobot');
    elements.revealedTraits = document.getElementById('revealedTraits');
    elements.mintBtnText = document.querySelector('.mint-btn-text');
    elements.mintBtnLoader = document.querySelector('.mint-btn-loader');
}

function setupEventListeners() {
    // Wallet connection
    elements.connectBtn.addEventListener('click', connectWallet);
    
    // Minting
    elements.mintBtn.addEventListener('click', handleMintClick);
    elements.decreaseQty.addEventListener('click', () => updateQuantity(-1));
    elements.increaseQty.addEventListener('click', () => updateQuantity(1));
    
    // Success modal
    elements.closeSuccess.addEventListener('click', closeSuccessModal);
    elements.successModal.querySelector('.modal-backdrop').addEventListener('click', closeSuccessModal);
    
    // Keyboard
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeSuccessModal();
        }
    });
}

async function initializeApp() {
    await loadContractData();
    await loadGallery();
    
    // Check for existing connection
    if (window.ethereum) {
        try {
            const accounts = await window.ethereum.request({ method: 'eth_accounts' });
            if (accounts.length > 0) {
                await connectWallet(true);
            }
        } catch (e) {
            console.log('No existing connection');
        }
    }
}

// ========== WALLET FUNCTIONS ==========

async function connectWallet(silent = false) {
    // Check if MetaMask is installed
    if (!window.ethereum) {
        if (!silent) {
            showStatus('Please install MetaMask to mint!', 'error');
            window.open('https://metamask.io/download/', '_blank');
        }
        return;
    }

    try {
        if (!silent) {
            showStatus('Connecting wallet...', 'info');
            elements.connectBtn.querySelector('.wallet-btn-text').textContent = 'Connecting...';
        }
        
        // Request accounts
        const accounts = await window.ethereum.request({ 
            method: 'eth_requestAccounts' 
        });
        
        if (accounts.length === 0) {
            throw new Error('No accounts found');
        }
        
        // Check and switch network
        const chainId = await window.ethereum.request({ method: 'eth_chainId' });
        if (chainId !== CONFIG.chainIdHex) {
            await switchNetwork();
        }
        
        // Setup ethers
        state.provider = new ethers.BrowserProvider(window.ethereum);
        state.signer = await state.provider.getSigner();
        state.address = await state.signer.getAddress();
        state.contract = new ethers.Contract(CONFIG.contractAddress, ABI, state.signer);
        state.isConnected = true;
        
        // Update UI
        updateWalletUI();
        
        if (!silent) {
            hideStatus();
        }
        
        // Setup listeners
        window.ethereum.on('accountsChanged', handleAccountsChanged);
        window.ethereum.on('chainChanged', handleChainChanged);
        
    } catch (error) {
        console.error('Connection error:', error);
        
        let message = 'Failed to connect wallet';
        if (error.code === 4001) {
            message = 'Connection rejected by user';
        } else if (error.message) {
            message = error.message;
        }
        
        if (!silent) {
            showStatus(message, 'error');
            elements.connectBtn.querySelector('.wallet-btn-text').textContent = 'Connect Wallet';
        }
    }
}

async function switchNetwork() {
    try {
        await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: CONFIG.chainIdHex }]
        });
    } catch (switchError) {
        // Chain doesn't exist, add it
        if (switchError.code === 4902) {
            await window.ethereum.request({
                method: 'wallet_addEthereumChain',
                params: [{
                    chainId: CONFIG.chainIdHex,
                    chainName: CONFIG.chainName,
                    nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
                    rpcUrls: [CONFIG.rpcUrl],
                    blockExplorerUrls: [CONFIG.blockExplorer]
                }]
            });
        } else {
            throw switchError;
        }
    }
}

function handleAccountsChanged(accounts) {
    if (accounts.length === 0) {
        // Disconnected
        state.isConnected = false;
        state.address = null;
        updateWalletUI();
        showStatus('Wallet disconnected', 'info');
    } else {
        // Account changed
        window.location.reload();
    }
}

function handleChainChanged() {
    window.location.reload();
}

function updateWalletUI() {
    if (state.isConnected && state.address) {
        const shortAddress = `${state.address.slice(0, 6)}...${state.address.slice(-4)}`;
        elements.connectBtn.querySelector('.wallet-btn-text').textContent = shortAddress;
        elements.connectBtn.classList.add('connected');
        elements.networkBadge.classList.remove('hidden');
        elements.mintBtnText.textContent = `Mint ${state.quantity} CLAWD${state.quantity > 1 ? 's' : ''}`;
    } else {
        elements.connectBtn.querySelector('.wallet-btn-text').textContent = 'Connect Wallet';
        elements.connectBtn.classList.remove('connected');
        elements.networkBadge.classList.add('hidden');
        elements.mintBtnText.textContent = 'Connect Wallet to Mint';
    }
}

// ========== MINTING FUNCTIONS ==========

function updateQuantity(delta) {
    state.quantity = Math.max(1, Math.min(CONFIG.maxQuantity, state.quantity + delta));
    elements.quantity.textContent = state.quantity;
    elements.totalPrice.textContent = (CONFIG.mintPrice * state.quantity).toFixed(3);
    
    if (state.isConnected) {
        elements.mintBtnText.textContent = `Mint ${state.quantity} CLAWD${state.quantity > 1 ? 's' : ''}`;
    }
}

async function handleMintClick() {
    if (!state.isConnected) {
        await connectWallet();
        return;
    }
    
    await mint();
}

async function mint() {
    if (!state.contract || state.isMinting) return;
    
    try {
        state.isMinting = true;
        elements.mintBtnText.classList.add('hidden');
        elements.mintBtnLoader.classList.remove('hidden');
        
        showStatus('Confirm the transaction in your wallet...', 'info');
        
        const value = ethers.parseEther((CONFIG.mintPrice * state.quantity).toString());
        
        let tx;
        if (state.quantity === 1) {
            tx = await state.contract.mint({ value });
        } else {
            tx = await state.contract.mintBatch(state.quantity, { value });
        }
        
        showStatus('Transaction submitted! Waiting for confirmation...', 'info');
        
        const receipt = await tx.wait();
        
        // Get minted token IDs from Transfer events
        const mintedIds = [];
        for (const log of receipt.logs) {
            try {
                const parsed = state.contract.interface.parseLog({
                    topics: log.topics,
                    data: log.data
                });
                if (parsed && parsed.name === 'Transfer' && parsed.args.from === '0x0000000000000000000000000000000000000000') {
                    mintedIds.push(parsed.args.tokenId.toString());
                }
            } catch (e) {}
        }
        
        // Show success with revealed robot
        hideStatus();
        await showSuccessModal(mintedIds);
        
        // Reload data
        await loadContractData();
        
    } catch (error) {
        console.error('Mint error:', error);
        
        let message = 'Minting failed. Please try again.';
        if (error.code === 'ACTION_REJECTED' || error.code === 4001) {
            message = 'Transaction was rejected';
        } else if (error.message?.includes('insufficient funds')) {
            message = 'Insufficient ETH balance';
        } else if (error.message?.includes('MaxSupplyReached')) {
            message = 'All CLAWDs have been minted!';
        }
        
        showStatus(message, 'error');
    } finally {
        state.isMinting = false;
        elements.mintBtnText.classList.remove('hidden');
        elements.mintBtnLoader.classList.add('hidden');
    }
}

async function showSuccessModal(tokenIds) {
    const count = tokenIds.length || state.quantity;
    const firstTokenId = tokenIds[0] || '1';
    
    elements.successMessage.textContent = `You minted ${count} CLAWD${count > 1 ? 's' : ''}!`;
    elements.viewOnOpenSea.href = `https://opensea.io/assets/base/${CONFIG.contractAddress}/${firstTokenId}`;
    
    // Load and show the revealed robot
    try {
        const provider = new ethers.JsonRpcProvider(CONFIG.rpcUrl);
        const contract = new ethers.Contract(CONFIG.contractAddress, ABI, provider);
        
        const svg = await contract.getSVG(firstTokenId);
        const traits = await contract.getTraits(firstTokenId);
        
        // Show robot image
        elements.revealedRobot.innerHTML = `<img src="data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}" alt="CLAWD #${firstTokenId}">`;
        
        // Show traits
        elements.revealedTraits.innerHTML = `
            <span class="revealed-trait">Body: ${traits[0]}</span>
            <span class="revealed-trait">Eyes: ${traits[1]}</span>
            <span class="revealed-trait">${traits[2]}</span>
            <span class="revealed-trait">${traits[5]}</span>
            ${traits[7] ? '<span class="revealed-trait">✨ Glow!</span>' : ''}
        `;
    } catch (e) {
        console.error('Failed to load revealed robot:', e);
        elements.revealedRobot.innerHTML = '<div style="font-size:4rem">🤖</div>';
        elements.revealedTraits.innerHTML = '';
    }
    
    elements.successModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function closeSuccessModal() {
    elements.successModal.classList.add('hidden');
    document.body.style.overflow = '';
}

// ========== DATA LOADING ==========

async function loadContractData() {
    try {
        const provider = new ethers.JsonRpcProvider(CONFIG.rpcUrl);
        const contract = new ethers.Contract(CONFIG.contractAddress, ABI, provider);
        
        const totalSupply = await contract.totalSupply();
        elements.totalMinted.textContent = totalSupply.toString();
        
    } catch (error) {
        console.error('Failed to load contract data:', error);
        elements.totalMinted.textContent = '?';
    }
}

async function loadGallery() {
    try {
        const provider = new ethers.JsonRpcProvider(CONFIG.rpcUrl);
        const contract = new ethers.Contract(CONFIG.contractAddress, ABI, provider);
        
        elements.galleryGrid.innerHTML = '';
        
        // Load sample previews (not actual minted ones to keep mystery)
        const sampleIds = [5, 15, 25, 42, 77, 100, 150, 200, 333, 500];
        
        for (const tokenId of sampleIds) {
            try {
                const svg = await contract.previewSVG(tokenId);
                
                const item = document.createElement('div');
                item.className = 'gallery-item';
                item.innerHTML = `
                    <img src="data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}" alt="Sample CLAWD">
                    <div class="gallery-item-info">
                        <span>Sample</span>
                    </div>
                `;
                
                elements.galleryGrid.appendChild(item);
            } catch (e) {
                console.error(`Failed to load sample ${tokenId}`);
            }
        }
        
        elements.galleryLoading.classList.add('hidden');
        
    } catch (error) {
        console.error('Failed to load gallery:', error);
        elements.galleryLoading.innerHTML = '<span>Failed to load gallery</span>';
    }
}

// ========== STATUS MESSAGES ==========

function showStatus(message, type = 'info') {
    elements.statusMessage.textContent = message;
    elements.statusMessage.className = `status-message ${type}`;
}

function hideStatus() {
    elements.statusMessage.className = 'status-message hidden';
}

// ========== SMOOTH SCROLL ==========

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});
