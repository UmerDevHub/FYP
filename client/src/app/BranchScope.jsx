import { CaretUpDownIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import Menu from '../components/staff/Menu.jsx';
import { useAllBranches } from '../features/admin/adminHooks.js';
import { useBranches } from '../features/sell/sellHooks.js';
import { BRANCH_PAGES } from './workspaceMenus.js';

// Admin: the branch shown on Overview and Inventory ('' is all). Other pages remember the last choice.
// "Branch 1, Wah Cantt", and "(inactive)" for a closed branch
function branchLabel(branch) {
  let label = `${branch.name}, ${branch.city}`;
  if (!branch.isActive) {
    label += ' (inactive)';
  }
  return label;
}

export function useBranchScope() {
  const { pathname, search } = useLocation();
  const [branchId, setBranchId] = useState('');
  if (BRANCH_PAGES.includes(pathname)) {
    let inAddress = '';
    const fromAddress = new URLSearchParams(search).get('branchId');
    if (fromAddress) {
      inAddress = fromAddress;
    }
    if (inAddress !== branchId) {
      setBranchId(inAddress);
    }
  }
  return branchId;
}

// Admin: choose a branch. From another page the choice opens that branch's inventory.
export function BranchPicker({ branchId }) {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const branchesQuery = useAllBranches();
  let branches = [];
  if (branchesQuery.data) {
    branches = branchesQuery.data;
  }
  const chosen = branches.find((branch) => String(branch.id) === branchId);

  function choose(id) {
    const isHere = BRANCH_PAGES.includes(pathname);

    // On the Overview and Inventory the other filters stay; from another page the choice opens the inventory.
    let params = new URLSearchParams('');
    let nextPath = '/staff/stock';
    if (isHere) {
      params = new URLSearchParams(search);
      nextPath = pathname;
    }

    params.delete('page');
    if (id) {
      params.set('branchId', id);
    } else {
      params.delete('branchId');
    }
    navigate({ pathname: nextPath, search: params.toString() });
  }

  let name = 'All branches';
  if (chosen) {
    name = chosen.name;
  }

  const items = [{ label: 'All branches', isChosen: !chosen, onSelect: () => choose('') }];
  for (const branch of branches) {
    items.push({
      label: branchLabel(branch),
      isChosen: branch === chosen,
      onSelect: () => choose(String(branch.id)),
    });
  }
  return (
    <div>
      <Menu
        align="left"
        label={`Branch shown on Overview and Inventory: ${name}`}
        buttonClassName="ws-button min-h-9! w-full justify-between! rounded-control! px-2.5! text-(length:--ws-text)!"
        button={
          <>
            <span className="truncate">{name}</span>
            <CaretUpDownIcon
              weight="bold"
              aria-hidden="true"
              className="size-3.5 shrink-0 text-muted"
            />
          </>
        }
        items={items}
      />
      <p className="mt-1.5 px-2.5 text-[12.5px] text-muted">For Overview and Inventory</p>
    </div>
  );
}

export function BranchName({ branchId }) {
  const branchesQuery = useBranches();
  let branch;
  if (branchesQuery.data) {
    branch = branchesQuery.data.find((item) => item.id === branchId);
  }

  let branchText = '–';
  if (branch) {
    branchText = `${branch.name}, ${branch.city}`;
  }

  return (
    <div className="px-2.5">
      <p className="text-[12.5px] text-muted">Your branch</p>
      <p className="truncate text-(length:--ws-text) font-semibold text-petrol">{branchText}</p>
    </div>
  );
}
